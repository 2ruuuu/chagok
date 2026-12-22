// 고른 프레임의 수치를 텍스트로 뽑는 Figma 플러그인 (읽기만 하고 파일은 안 바꿈)
// Figma 플러그인 실행 환경이 ?. ?? ...객체 를 못 읽을 수 있어서 안 씀

const SHAPES = ["VECTOR", "BOOLEAN_OPERATION", "STAR", "POLYGON", "LINE"];
const CONTAINERS = ["FRAME", "COMPONENT", "INSTANCE", "COMPONENT_SET"];

const variableNames = new Map();
const styleNames = new Map();

// 1.005 같은 값은 반올림, 시안이 40.5면 40.5 그대로 보이게
const num = (value) => String(Math.round(value * 100) / 100);

const getVariableName = async (id) => {
  if (!variableNames.has(id)) {
    let name = "";
    try {
      const variable = await figma.variables.getVariableByIdAsync(id);
      if (variable) name = variable.name;
    } catch (_error) {
      // 라이브러리에서 못 불러오는 변수는 이름 없이 값만
    }
    variableNames.set(id, name);
  }
  return variableNames.get(id);
};

const getStyleName = async (id) => {
  if (typeof id !== "string" || id === "") return "";
  if (!styleNames.has(id)) {
    let name = "";
    try {
      const style = await figma.getStyleByIdAsync(id);
      if (style) name = style.name;
    } catch (_error) {
      // 못 불러오는 스타일은 이름 없이 값만
    }
    styleNames.set(id, name);
  }
  return styleNames.get(id);
};

const toHex = (color) =>
  `#${[color.r, color.g, color.b]
    .map((channel) =>
      Math.round(channel * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

const withAlpha = (color, alpha) =>
  alpha < 1 ? `${toHex(color)}/${num(alpha * 100)}%` : toHex(color);

const formatPaint = async (paint) => {
  const opacity = paint.opacity === undefined ? 1 : paint.opacity;
  if (paint.type === "SOLID") {
    const bound = paint.boundVariables ? paint.boundVariables.color : undefined;
    const name = bound ? await getVariableName(bound.id) : "";
    const value = withAlpha(paint.color, opacity);
    return name ? `${value}(${name})` : value;
  }
  if (paint.type.startsWith("GRADIENT")) {
    const stops = paint.gradientStops.map(
      (stop) =>
        `${withAlpha(stop.color, stop.color.a)} ${num(stop.position * 100)}%`,
    );
    // 방향은 transform 값으로만 알 수 있어서 그대로 남김
    const transform = paint.gradientTransform
      .map((row) => row.map(num).join(","))
      .join(";");
    return `${paint.type}[${stops.join(", ")}] transform=${transform} opacity=${num(opacity * 100)}%`;
  }
  if (paint.type === "IMAGE") {
    return `IMAGE(${paint.scaleMode}) opacity=${num(opacity * 100)}%`;
  }
  return paint.type;
};

const formatPaints = async (paints) => {
  if (paints === figma.mixed) return "mixed";
  if (!Array.isArray(paints)) return "";
  const visible = paints.filter((paint) => paint.visible !== false);
  return (await Promise.all(visible.map(formatPaint))).join(" + ");
};

const formatLength = (value) => {
  if (value.unit === "AUTO") return "auto";
  return `${num(value.value)}${value.unit === "PERCENT" ? "%" : "px"}`;
};

const formatSides = (node, names) => {
  const values = names.map((name) => num(node[name]));
  return new Set(values).size === 1 ? values[0] : values.join(" ");
};

const formatLayout = (node) => {
  const parts = [];
  const mode = node.layoutMode;
  if (mode && mode !== "NONE") {
    const padding = formatSides(node, [
      "paddingTop",
      "paddingRight",
      "paddingBottom",
      "paddingLeft",
    ]);
    parts.push(`layout=${mode}`, `padding=${padding}`);
    if (mode === "GRID") {
      parts.push(
        `rows=${node.gridRowCount} cols=${node.gridColumnCount}`,
        `rowGap=${num(node.gridRowGap)} colGap=${num(node.gridColumnGap)}`,
      );
    } else {
      // SPACE_BETWEEN이면 itemSpacing 숫자는 실제 간격이 아님
      const isAuto = node.primaryAxisAlignItems === "SPACE_BETWEEN";
      parts.push(`gap=${isAuto ? "auto" : num(node.itemSpacing)}`);
      if (node.layoutWrap === "WRAP") {
        const crossGap =
          typeof node.counterAxisSpacing === "number"
            ? num(node.counterAxisSpacing)
            : "auto";
        parts.push(`wrap crossGap=${crossGap}`);
      }
      parts.push(
        `align=${node.primaryAxisAlignItems}/${node.counterAxisAlignItems}`,
      );
    }
  }
  if (node.layoutSizingHorizontal) {
    parts.push(
      `sizing=${node.layoutSizingHorizontal}/${node.layoutSizingVertical}`,
    );
  }
  if (node.layoutPositioning === "ABSOLUTE") parts.push("absolute");
  for (const key of ["minWidth", "maxWidth", "minHeight", "maxHeight"]) {
    if (typeof node[key] === "number") parts.push(`${key}=${num(node[key])}`);
  }
  return parts;
};

const formatRadius = (node) => {
  if (node.cornerRadius === undefined) return "";
  if (node.cornerRadius !== figma.mixed) {
    return node.cornerRadius > 0 ? num(node.cornerRadius) : "";
  }
  return formatSides(node, [
    "topLeftRadius",
    "topRightRadius",
    "bottomRightRadius",
    "bottomLeftRadius",
  ]);
};

const formatStroke = async (node) => {
  if (!node.strokes || node.strokes.length === 0) return "";
  const paint = await formatPaints(node.strokes);
  if (!paint) return "";
  const weight =
    node.strokeWeight === figma.mixed
      ? formatSides(node, [
          "strokeTopWeight",
          "strokeRightWeight",
          "strokeBottomWeight",
          "strokeLeftWeight",
        ])
      : num(node.strokeWeight);
  const isDashed = node.dashPattern && node.dashPattern.length > 0;
  const dash = isDashed ? ` dash=${node.dashPattern.map(num).join(",")}` : "";
  return `${weight} ${node.strokeAlign} ${paint}${dash}`;
};

const formatEffects = (effects) => {
  if (!Array.isArray(effects)) return "";
  return effects
    .filter((effect) => effect.visible !== false)
    .map((effect) => {
      if (!effect.offset) {
        const radius = effect.radius === undefined ? "" : num(effect.radius);
        return `${effect.type}(${radius})`;
      }
      const size = [
        effect.offset.x,
        effect.offset.y,
        effect.radius,
        effect.spread || 0,
      ];
      return `${effect.type}(${size.map(num).join(" ")} ${withAlpha(effect.color, effect.color.a)})`;
    })
    .join(" + ");
};

// 한 글상자 안에서 굵기 · 색이 다르면 조각마다 한 줄
const formatText = async (node, indent) => {
  const segments = node.getStyledTextSegments([
    "fontName",
    "fontSize",
    "lineHeight",
    "letterSpacing",
    "fills",
    "textStyleId",
    "textDecoration",
  ]);
  const lines = [];
  for (const segment of segments) {
    const style = await getStyleName(segment.textStyleId);
    const parts = [
      JSON.stringify(segment.characters),
      style ? `style=${style}` : "style=없음",
      `font=${segment.fontName.family}/${segment.fontName.style}`,
      `size=${num(segment.fontSize)}`,
      `lh=${formatLength(segment.lineHeight)}`,
      `ls=${formatLength(segment.letterSpacing)}`,
      `color=${await formatPaints(segment.fills)}`,
    ];
    if (segment.textDecoration !== "NONE") parts.push(segment.textDecoration);
    lines.push(`${indent}  ${parts.join(" ")}`);
  }
  return lines;
};

// 이보다 큰 묶음은 도형으로만 되어 있어도 안쪽까지 뽑음 (하단 바, 헤더 버튼 묶음)
const MAX_ICON_SIZE = 64;

// 도형으로만 된 작은 묶음은 아이콘으로 보고 안쪽은 안 뽑음
const isIcon = (node) => {
  if (SHAPES.includes(node.type)) return true;
  if (!node.children) return false;
  if (node.width > MAX_ICON_SIZE || node.height > MAX_ICON_SIZE) return false;
  const visible = node.children.filter((child) => child.visible);
  return visible.length > 0 && visible.every(isIcon);
};

const getComponentName = async (node) => {
  if (node.type !== "INSTANCE") return "";
  try {
    const main = await node.getMainComponentAsync();
    if (!main) return "";
    const isVariant = main.parent && main.parent.type === "COMPONENT_SET";
    return isVariant ? `${main.parent.name} {${main.name}}` : main.name;
  } catch (_error) {
    return "";
  }
};

const describe = async (node, origin, depth, lines) => {
  if (!node.visible) return;
  const indent = "  ".repeat(depth);
  const icon = depth > 0 && isIcon(node);
  const box = node.absoluteBoundingBox;
  const parts = [`${indent}- ${icon ? "ICON" : node.type} "${node.name}"`];

  // 좌표는 맨 바깥 프레임 왼쪽 위 기준, 크기는 화면에 보이는 크기
  if (box) {
    parts.push(
      `@${num(box.x - origin.x)},${num(box.y - origin.y)} ${num(box.width)}x${num(box.height)}`,
    );
  }
  const component = await getComponentName(node);
  if (component) parts.push(`component="${component}"`);
  parts.push(...formatLayout(node));

  const radius = formatRadius(node);
  if (radius) parts.push(`radius=${radius}`);
  if (node.type !== "TEXT" && node.fills !== undefined) {
    const fill = await formatPaints(node.fills);
    if (fill) parts.push(`fill=${fill}`);
  }
  const stroke = await formatStroke(node);
  if (stroke) parts.push(`stroke=${stroke}`);
  const effects = formatEffects(node.effects);
  if (effects) parts.push(`effect=${effects}`);
  if (node.opacity !== undefined && node.opacity < 1) {
    parts.push(`opacity=${num(node.opacity * 100)}%`);
  }
  if (node.rotation) parts.push(`rotate=${num(node.rotation)}`);
  if (node.clipsContent) parts.push("clip");
  if (node.type === "TEXT") {
    parts.push(
      `textAlign=${node.textAlignHorizontal}/${node.textAlignVertical}`,
      `resize=${node.textAutoResize}`,
    );
    if (node.textTruncation === "ENDING") {
      parts.push(`truncate maxLines=${node.maxLines}`);
    }
  }
  lines.push(parts.join(" "));

  if (node.type === "TEXT") {
    lines.push(...(await formatText(node, indent)));
    return;
  }
  if (icon || !node.children) return;
  for (const child of node.children) {
    await describe(child, origin, depth + 1, lines);
  }
};

// 섹션 안에 있는 화면까지 찾기
const collectScreens = (nodes) =>
  nodes.flatMap((node) => {
    if (!node.visible) return [];
    if (node.type === "SECTION") return collectScreens(node.children);
    return CONTAINERS.includes(node.type) ? [node] : [];
  });

const extract = async (scope) => {
  const roots =
    scope === "page"
      ? collectScreens(figma.currentPage.children)
      : figma.currentPage.selection.flatMap((node) =>
          node.type === "SECTION" ? collectScreens(node.children) : [node],
        );
  const lines = [
    `# ${figma.root.name} / ${figma.currentPage.name}`,
    "# @x,y = 화면 왼쪽 위 기준, 크기 = 폭x높이, padding · radius 네 값 = 위 오른쪽 아래 왼쪽(radius는 왼쪽위부터 시계 방향)",
  ];
  let count = 0;
  for (const root of roots) {
    if (!root.visible || !root.absoluteBoundingBox) continue;
    count += 1;
    figma.ui.postMessage({
      type: "progress",
      text: `${count} / ${roots.length} ${root.name}`,
    });
    lines.push("", `## ${root.name} (${root.id})`);
    await describe(root, root.absoluteBoundingBox, 0, lines);
  }
  return { text: lines.join("\n"), count };
};

figma.showUI(__html__, { width: 440, height: 520, themeColors: true });

figma.ui.onmessage = async (message) => {
  if (message.type !== "extract") return;
  try {
    const result = await extract(message.scope);
    figma.ui.postMessage({
      type: "result",
      text: result.text,
      count: result.count,
      page: figma.currentPage.name,
    });
  } catch (error) {
    figma.ui.postMessage({ type: "error", text: String(error) });
  }
};
