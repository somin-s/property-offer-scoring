// Whitetail UI Builder — v4 (spec-aligned)
// Builds the full Whitetail UI as flat Figma mockups on a single page for a
// designer to redesign from. Follows docs/PROJECT_SPEC.md + docs/DESIGN_BRIEF.md.
//
// Coverage (one frame each):
//   Home, Search, Property, Suburb (Overview/Schools/Flood Risk),
//   Loan calculator, Compare, Inspection calendar, Conveyancer,
//   Co-pilot: 4 states (collapsed, collapsed+hint, expanded, voice listening).
// Plus a Primitives reference strip below.
//
// All colours pull from design tokens published as Figma Variables. Safe to re-run.

figma.showUI(__html__, { width: 380, height: 380 })

figma.ui.onmessage = async (msg) => {
  try {
    if (msg.type === 'build') await runCapture()
    else if (msg.type === 'close') figma.closePlugin()
  } catch (err) {
    var text = err && err.message ? err.message : String(err)
    figma.ui.postMessage({ type: 'error', text: text })
  }
}

// ============================================================================
// Constants
// ============================================================================

var PAGE_NAME = 'Whitetail — Live Capture (v1)'
var SCREENS_FRAME_NAME = 'Screens'
var PRIMITIVES_FRAME_NAME = 'Primitives'
var COLLECTION_COLOR = 'Whitetail / Colors'
var COLLECTION_RADIUS = 'Whitetail / Radius'
var COLLECTION_TYPE = 'Whitetail / Type'

var SCREEN_W = 1280

// Tokens mirror src/app/globals.css (:root, light mode)
var TOKENS_OKLCH = {
  'color/background':           [0.99, 0, 0],
  'color/foreground':           [0.15, 0.01, 260],
  'color/card':                 [1, 0, 0],
  'color/card-foreground':      [0.15, 0.01, 260],
  'color/popover':              [1, 0, 0],
  'color/popover-foreground':   [0.15, 0.01, 260],
  'color/primary':              [0.55, 0.18, 250],
  'color/primary-foreground':   [0.99, 0, 0],
  'color/secondary':            [0.96, 0.01, 250],
  'color/secondary-foreground': [0.25, 0.02, 250],
  'color/muted':                [0.96, 0.005, 260],
  'color/muted-foreground':     [0.5, 0.02, 260],
  'color/accent':               [0.65, 0.15, 165],
  'color/accent-foreground':    [0.15, 0.01, 260],
  'color/destructive':          [0.577, 0.245, 27.325],
  'color/border':               [0.91, 0.005, 260],
  'color/input':                [0.91, 0.005, 260],
  'color/ring':                 [0.55, 0.18, 250],
  'color/chart-1':              [0.55, 0.18, 250],
  'color/chart-2':              [0.65, 0.15, 165],
  'color/chart-3':              [0.7, 0.12, 80],
  'color/chart-4':              [0.6, 0.16, 310],
  'color/chart-5':              [0.55, 0.2, 30]
}

var TOKENS_RADIUS = {
  'radius/sm': 4.8,
  'radius/md': 6.4,
  'radius/lg': 8,
  'radius/xl': 11.2,
  'radius/2xl': 14.4,
  'radius/3xl': 17.6,
  'radius/4xl': 20.8
}

var TOKENS_TYPE_SIZE = {
  'type/xs': 12,
  'type/sm': 14,
  'type/base': 16,
  'type/lg': 18,
  'type/xl': 20,
  'type/2xl': 24,
  'type/3xl': 30,
  'type/4xl': 36
}

var COLORS = {}
var FONT_FAMILY = 'Inter'

// ============================================================================
// Orchestrator
// ============================================================================

async function runCapture() {
  log('Loading pages...')
  await figma.loadAllPagesAsync()

  var page = figma.root.children.find(function (p) { return p.name === PAGE_NAME })
  if (!page) {
    page = figma.createPage()
    page.name = PAGE_NAME
    log('Created page: ' + PAGE_NAME)
  } else {
    log('Reusing page: ' + PAGE_NAME)
  }
  await figma.setCurrentPageAsync(page)

  log('Loading fonts...')
  await loadBestFont()
  log('Font: ' + FONT_FAMILY)

  log('Publishing design tokens...')
  var tokenCount = await publishTokens()
  log('Tokens published: ' + tokenCount)

  removeChildByName(page, SCREENS_FRAME_NAME)
  removeChildByName(page, PRIMITIVES_FRAME_NAME)
  removeChildByName(page, 'Hello Whitetail')

  log('Building screens...')
  var screens = buildScreensRoot()
  page.appendChild(screens)

  // Row 1: core journey
  var row1 = buildRow('Core journey')
  screens.appendChild(row1.section)
  log('  Home...'); row1.items.appendChild(buildHomeScreen())
  log('  Search results...'); row1.items.appendChild(buildSearchScreen())
  log('  Property detail...'); row1.items.appendChild(buildPropertyScreen())

  // Row 2: suburb intelligence (3 tabs as 3 mockups)
  var row2 = buildRow('Suburb intelligence (3 tab states)')
  screens.appendChild(row2.section)
  log('  Suburb (Overview)...'); row2.items.appendChild(buildSuburbScreen('Overview'))
  log('  Suburb (Schools)...'); row2.items.appendChild(buildSuburbScreen('Schools'))
  log('  Suburb (Flood Risk)...'); row2.items.appendChild(buildSuburbScreen('Flood Risk'))

  // Row 3: tools (4 required by spec PR-3.11..3.14)
  var row3 = buildRow('Tools (mockups)')
  screens.appendChild(row3.section)
  log('  Loan calculator...'); row3.items.appendChild(buildLoanCalcScreen())
  log('  Compare...'); row3.items.appendChild(buildCompareScreen())
  log('  Inspection calendar...'); row3.items.appendChild(buildInspectionScreen())
  log('  Conveyancer...'); row3.items.appendChild(buildConveyancerScreen())

  // Row 4: co-pilot states
  var row4 = buildRow('Co-pilot states')
  screens.appendChild(row4.section)
  log('  Co-pilot states...'); row4.items.appendChild(buildCopilotStates())

  log('Building primitives strip...')
  var prims = buildPrimitivesRoot()
  page.appendChild(prims)
  prims.y = screens.y + screens.height + 200

  log('  Button...'); prims.appendChild(wrapPrimitive('Button', await buildButton()))
  log('  Input...'); prims.appendChild(wrapPrimitive('Input', await buildInput()))
  log('  Card...'); prims.appendChild(wrapPrimitive('Card', await buildCard()))
  log('  Badge...'); prims.appendChild(wrapPrimitive('Badge', await buildBadge()))
  log('  Select...'); prims.appendChild(wrapPrimitive('Select', await buildSelect()))
  log('  Slider...'); prims.appendChild(wrapPrimitive('Slider', await buildSlider()))
  log('  Avatar...'); prims.appendChild(wrapPrimitive('Avatar', await buildAvatar()))
  log('  Separator...'); prims.appendChild(wrapPrimitive('Separator', await buildSeparator()))
  log('  Label...'); prims.appendChild(wrapPrimitive('Label', await buildLabel()))

  figma.viewport.scrollAndZoomIntoView([screens])

  log('Done.')
  figma.ui.postMessage({ type: 'done' })
}

function removeChildByName(page, name) {
  var existing = page.children.find(function (n) { return n.name === name })
  if (existing) existing.remove()
}

function log(text) {
  figma.ui.postMessage({ type: 'log', text: text })
}

// ============================================================================
// Colour math: oklch → sRGB
// ============================================================================

function oklchToRgb(L, C, h) {
  var hRad = (h * Math.PI) / 180
  var a = C * Math.cos(hRad)
  var b = C * Math.sin(hRad)
  var l_ = L + 0.3963377774 * a + 0.2158037573 * b
  var m_ = L - 0.1055613458 * a - 0.0638541728 * b
  var s_ = L - 0.0894841775 * a - 1.2914855480 * b
  var l3 = l_ * l_ * l_, m3 = m_ * m_ * m_, s3 = s_ * s_ * s_
  var rL = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3
  var gL = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3
  var bL = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3
  return { r: linearToSrgb(rL), g: linearToSrgb(gL), b: linearToSrgb(bL) }
}

function linearToSrgb(x) {
  if (x <= 0) return 0
  if (x >= 1) return 1
  return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055
}

// ============================================================================
// Token publishing
// ============================================================================

async function publishTokens() {
  var collections = await figma.variables.getLocalVariableCollectionsAsync()
  var allVars = await figma.variables.getLocalVariablesAsync()
  var count = 0

  var colCollection = collections.find(function (c) { return c.name === COLLECTION_COLOR })
  if (!colCollection) colCollection = figma.variables.createVariableCollection(COLLECTION_COLOR)
  var colMode = colCollection.modes[0].modeId
  for (var colName in TOKENS_OKLCH) {
    var triple = TOKENS_OKLCH[colName]
    var rgbVal = oklchToRgb(triple[0], triple[1], triple[2])
    COLORS[colName] = rgbVal
    var existingCol = findVar(allVars, colName, colCollection.id)
    if (!existingCol) existingCol = figma.variables.createVariable(colName, colCollection, 'COLOR')
    existingCol.setValueForMode(colMode, rgbVal)
    count++
  }

  var radCollection = collections.find(function (c) { return c.name === COLLECTION_RADIUS })
  if (!radCollection) radCollection = figma.variables.createVariableCollection(COLLECTION_RADIUS)
  var radMode = radCollection.modes[0].modeId
  for (var radName in TOKENS_RADIUS) {
    var existingRad = findVar(allVars, radName, radCollection.id)
    if (!existingRad) existingRad = figma.variables.createVariable(radName, radCollection, 'FLOAT')
    existingRad.setValueForMode(radMode, TOKENS_RADIUS[radName])
    count++
  }

  var typCollection = collections.find(function (c) { return c.name === COLLECTION_TYPE })
  if (!typCollection) typCollection = figma.variables.createVariableCollection(COLLECTION_TYPE)
  var typMode = typCollection.modes[0].modeId
  for (var typName in TOKENS_TYPE_SIZE) {
    var existingTyp = findVar(allVars, typName, typCollection.id)
    if (!existingTyp) existingTyp = figma.variables.createVariable(typName, typCollection, 'FLOAT')
    existingTyp.setValueForMode(typMode, TOKENS_TYPE_SIZE[typName])
    count++
  }

  return count
}

function findVar(list, name, collectionId) {
  return list.find(function (v) { return v.name === name && v.variableCollectionId === collectionId })
}

// ============================================================================
// Generic helpers
// ============================================================================

async function loadBestFont() {
  var styles = ['Regular', 'Medium', 'Semi Bold', 'Bold']
  var candidates = ['Geist', 'Inter']
  for (var i = 0; i < candidates.length; i++) {
    var family = candidates[i]
    try {
      for (var j = 0; j < styles.length; j++) {
        await figma.loadFontAsync({ family: family, style: styles[j] })
      }
      FONT_FAMILY = family
      return
    } catch (_e) {}
  }
  throw new Error('No supported font found (tried Geist, Inter)')
}

function solid(colorName, alpha) {
  var c = COLORS[colorName]
  if (!c) throw new Error('Unknown colour token: ' + colorName)
  return { type: 'SOLID', color: c, opacity: alpha == null ? 1 : alpha }
}

function makeText(chars, size, style, colorName, alpha) {
  var t = figma.createText()
  t.fontName = { family: FONT_FAMILY, style: style || 'Regular' }
  t.fontSize = size
  t.characters = chars
  t.fills = [solid(colorName, alpha)]
  return t
}

// Fix-width text wrapper: sets autoResize to HEIGHT and resizes to the given width.
function wrapText(t, width) {
  t.textAutoResize = 'HEIGHT'
  t.resize(width, t.height)
  return t
}

function applyLayout(node, layout) {
  if (!layout) return
  if (layout.direction) {
    node.layoutMode = layout.direction
    node.primaryAxisSizingMode = layout.primary || 'AUTO'
    node.counterAxisSizingMode = layout.counter || 'AUTO'
  }
  if (layout.paddingX != null) { node.paddingLeft = layout.paddingX; node.paddingRight = layout.paddingX }
  if (layout.paddingY != null) { node.paddingTop = layout.paddingY; node.paddingBottom = layout.paddingY }
  if (layout.paddingTop != null) node.paddingTop = layout.paddingTop
  if (layout.paddingBottom != null) node.paddingBottom = layout.paddingBottom
  if (layout.paddingLeft != null) node.paddingLeft = layout.paddingLeft
  if (layout.paddingRight != null) node.paddingRight = layout.paddingRight
  if (layout.gap != null) node.itemSpacing = layout.gap
  if (layout.align) {
    node.primaryAxisAlignItems = layout.align
    node.counterAxisAlignItems = layout.cross || 'CENTER'
  }
}

function frame(name, layout) {
  var f = figma.createFrame()
  f.name = name
  applyLayout(f, layout)
  return f
}

function component(name, layout) {
  var c = figma.createComponent()
  c.name = name
  applyLayout(c, layout)
  return c
}

function stretch(node) { node.layoutAlign = 'STRETCH'; return node }
function grow(node) { node.layoutGrow = 1; return node }

// Plain (non-auto-layout) frame whose children are positioned manually via x/y.
function canvasFrame(name, w, h, fillToken, fillAlpha) {
  var f = figma.createFrame()
  f.name = name
  f.resize(w, h)
  if (fillToken) f.fills = [solid(fillToken, fillAlpha == null ? 1 : fillAlpha)]
  else f.fills = []
  return f
}

function rect(w, h, fillToken, alpha) {
  var r = figma.createRectangle()
  r.resize(w, h)
  if (fillToken) r.fills = [solid(fillToken, alpha == null ? 1 : alpha)]
  else r.fills = []
  return r
}

function placeholder(name, w, h, label, fillToken, alpha) {
  var f = frame(name, {
    direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED',
    align: 'CENTER', cross: 'CENTER'
  })
  f.resize(w, h)
  f.fills = [solid(fillToken || 'color/muted', alpha == null ? 1 : alpha)]
  f.strokes = [solid('color/border', 1)]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE'
  f.cornerRadius = 8
  f.appendChild(makeText(label, 12, 'Medium', 'color/muted-foreground', 1))
  return f
}

// A small square coloured token serving as an icon slot (14–24px)
function iconSlot(size, token, alpha) {
  var r = rect(size, size, token || 'color/foreground', alpha == null ? 0.8 : alpha)
  r.cornerRadius = 3
  return r
}

function badge(label, variant) {
  var v = variant || 'default'
  var bg, fg, bgAlpha = 1, border = null
  if (v === 'default') { bg = 'color/primary'; fg = 'color/primary-foreground' }
  else if (v === 'secondary') { bg = 'color/secondary'; fg = 'color/secondary-foreground' }
  else if (v === 'outline') { bg = 'color/background'; fg = 'color/foreground'; bgAlpha = 0; border = 'color/border' }
  else if (v === 'tint') { bg = 'color/primary'; fg = 'color/primary'; bgAlpha = 0.1 }
  else if (v === 'destructive') { bg = 'color/destructive'; fg = 'color/destructive'; bgAlpha = 0.12 }
  else if (v === 'accent') { bg = 'color/accent'; fg = 'color/accent-foreground'; bgAlpha = 1 }
  var f = frame('Badge', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 10, paddingY: 0, align: 'CENTER', cross: 'CENTER'
  })
  f.resize(f.width, 22); f.cornerRadius = 20.8
  f.fills = bgAlpha > 0 ? [solid(bg, bgAlpha)] : []
  if (border) { f.strokes = [solid(border, 1)]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE' }
  f.appendChild(makeText(label, 12, 'Medium', fg, 1))
  return f
}

// Removable transparency chip — has a small "×" glyph
function removableChip(label) {
  var f = frame('Chip', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 10, paddingY: 0, gap: 6, align: 'CENTER', cross: 'CENTER'
  })
  f.resize(f.width, 26); f.cornerRadius = 20.8
  f.fills = [solid('color/primary', 0.08)]
  f.strokes = [solid('color/primary', 0.25)]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE'
  f.appendChild(makeText(label, 12, 'Medium', 'color/primary', 1))
  f.appendChild(makeText('\u00D7', 14, 'Medium', 'color/primary', 0.7))
  return f
}

function button(label, variant, size) {
  var v = variant || 'default'
  var height = size === 'lg' ? 40 : (size === 'sm' ? 28 : 36)
  var px = size === 'lg' ? 16 : (size === 'sm' ? 10 : 14)
  var bg = 'color/primary', fg = 'color/primary-foreground', bgAlpha = 1, border = null
  if (v === 'outline') { bg = 'color/background'; fg = 'color/foreground'; border = 'color/border' }
  else if (v === 'secondary') { bg = 'color/secondary'; fg = 'color/secondary-foreground' }
  else if (v === 'ghost') { bg = 'color/background'; fg = 'color/foreground'; bgAlpha = 0 }
  else if (v === 'destructive') { bg = 'color/destructive'; fg = 'color/primary-foreground' }
  var f = frame('Button', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: px, paddingY: 0, gap: 6, align: 'CENTER', cross: 'CENTER'
  })
  f.resize(f.width, height); f.cornerRadius = 8
  f.fills = bgAlpha > 0 ? [solid(bg, bgAlpha)] : []
  if (border) { f.strokes = [solid(border, 1)]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE' }
  f.appendChild(makeText(label, size === 'lg' ? 15 : (size === 'sm' ? 13 : 14), 'Medium', fg, 1))
  return f
}

function card(name, opts) {
  opts = opts || {}
  var f = frame(name, {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: opts.padX != null ? opts.padX : 20,
    paddingY: opts.padY != null ? opts.padY : 20,
    gap: opts.gap != null ? opts.gap : 14,
    align: 'MIN', cross: 'MIN'
  })
  f.fills = [solid('color/card', 1)]
  f.strokes = [solid('color/border', 1)]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE'
  f.cornerRadius = opts.radius != null ? opts.radius : 12
  return f
}

// ============================================================================
// Shared: Header + Footer (global shell per DESIGN_BRIEF §5)
// ============================================================================

function buildHeader(width) {
  var h = frame('Header', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 40, paddingY: 0, gap: 0, align: 'SPACE_BETWEEN', cross: 'CENTER'
  })
  h.resize(width, 64)
  h.fills = [solid('color/background', 1)]
  h.strokes = [solid('color/border', 1)]; h.strokeWeight = 1; h.strokeAlign = 'INSIDE'

  // Left: logo + brand (matches src/components/layout/Header.tsx)
  var left = frame('Brand', { direction: 'HORIZONTAL', gap: 8, align: 'CENTER', cross: 'CENTER' })
  left.fills = []
  var logoBg = frame('Logo', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
  logoBg.resize(32, 32); logoBg.fills = [solid('color/primary', 1)]; logoBg.cornerRadius = 6
  logoBg.appendChild(iconSlot(14, 'color/primary-foreground', 1))
  left.appendChild(logoBg)
  left.appendChild(makeText('Whitetail', 18, 'Semi Bold', 'color/foreground', 1))
  h.appendChild(left)

  // Center: nav links (real routes)
  var nav = frame('Nav', { direction: 'HORIZONTAL', gap: 4, align: 'CENTER', cross: 'CENTER' })
  nav.fills = []
  var items = ['Search', 'Suburbs', 'Tools']
  for (var i = 0; i < items.length; i++) {
    var navBtn = frame('N', { direction: 'HORIZONTAL', paddingX: 10, paddingY: 6, align: 'CENTER', cross: 'CENTER' })
    navBtn.fills = []; navBtn.cornerRadius = 6
    navBtn.appendChild(makeText(items[i], 14, 'Medium', 'color/foreground', 1))
    nav.appendChild(navBtn)
  }
  h.appendChild(nav)

  // Right: Ask Whitetail CTA (real — keeps MessageCircle + label)
  var ask = frame('Ask', { direction: 'HORIZONTAL', paddingX: 12, paddingY: 0, gap: 8, align: 'CENTER', cross: 'CENTER' })
  ask.resize(ask.width, 32)
  ask.fills = [solid('color/background', 1)]
  ask.strokes = [solid('color/border', 1)]; ask.strokeWeight = 1; ask.strokeAlign = 'INSIDE'
  ask.cornerRadius = 8
  ask.appendChild(iconSlot(14, 'color/foreground', 0.8))
  ask.appendChild(makeText('Ask Whitetail', 13, 'Medium', 'color/foreground', 1))
  h.appendChild(ask)
  return h
}

function buildFooter(width) {
  var f = frame('Footer', {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 40, paddingY: 40, gap: 24, align: 'MIN', cross: 'MIN'
  })
  f.resize(width, f.height)
  f.fills = [solid('color/muted', 0.3)]
  f.strokes = [solid('color/border', 1)]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE'

  var topRow = frame('Top', { direction: 'HORIZONTAL', align: 'SPACE_BETWEEN', cross: 'CENTER' })
  stretch(topRow); topRow.fills = []
  var brand = frame('Brand', { direction: 'HORIZONTAL', gap: 8, align: 'CENTER', cross: 'CENTER' })
  brand.fills = []
  var logoSmall = frame('L', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
  logoSmall.resize(24, 24); logoSmall.fills = [solid('color/primary', 1)]; logoSmall.cornerRadius = 4
  logoSmall.appendChild(iconSlot(12, 'color/primary-foreground', 1))
  brand.appendChild(logoSmall)
  brand.appendChild(makeText('Whitetail', 14, 'Medium', 'color/foreground', 1))
  brand.appendChild(makeText('— AI-powered property search', 14, 'Regular', 'color/muted-foreground', 1))
  topRow.appendChild(brand)

  var links = frame('Links', { direction: 'HORIZONTAL', gap: 24, align: 'CENTER', cross: 'CENTER' })
  links.fills = []
  var linkNames = ['Search', 'Surry Hills', 'Marrickville', 'Bondi', 'Parramatta', 'Chatswood']
  for (var li = 0; li < linkNames.length; li++)
    links.appendChild(makeText(linkNames[li], 14, 'Regular', 'color/muted-foreground', 1))
  topRow.appendChild(links)

  f.appendChild(topRow)

  var sep = rect(width - 80, 1, 'color/border', 1)
  f.appendChild(sep)
  f.appendChild(makeText('\u00A9 2026 Whitetail. Demo only — no real transactions.', 12, 'Regular', 'color/muted-foreground', 1))
  return f
}

// ============================================================================
// Shared cards: listing, suburb
// ============================================================================

function listingCard(address, suburbLine, price, beds, baths, parking, width) {
  var w = width || 300
  var c = frame('Listing', {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 0, paddingY: 0, gap: 0, align: 'MIN', cross: 'MIN'
  })
  c.resize(w, c.height)
  c.fills = [solid('color/card', 1)]
  c.strokes = [solid('color/border', 1)]; c.strokeWeight = 1; c.strokeAlign = 'INSIDE'
  c.cornerRadius = 12
  c.clipsContent = true

  var img = placeholder('Image', w, Math.round(w * 0.66), 'Property photo', 'color/muted', 1)
  img.cornerRadius = 0; img.strokes = []
  c.appendChild(img)

  var body = frame('Body', {
    direction: 'VERTICAL', paddingX: 14, paddingY: 14, gap: 4, align: 'MIN', cross: 'MIN'
  })
  stretch(body); body.fills = []
  body.appendChild(makeText(price, 18, 'Semi Bold', 'color/foreground', 1))
  body.appendChild(makeText(address, 14, 'Medium', 'color/foreground', 1))
  body.appendChild(makeText(suburbLine, 13, 'Regular', 'color/muted-foreground', 1))

  var specs = frame('Specs', { direction: 'HORIZONTAL', gap: 12, align: 'MIN', cross: 'CENTER' })
  specs.fills = []; specs.paddingTop = 8
  specs.appendChild(makeText(beds + ' bed', 12, 'Regular', 'color/muted-foreground', 1))
  specs.appendChild(makeText(baths + ' bath', 12, 'Regular', 'color/muted-foreground', 1))
  specs.appendChild(makeText(parking + ' car', 12, 'Regular', 'color/muted-foreground', 1))
  body.appendChild(specs)

  c.appendChild(body)
  return c
}

function suburbCard(name, region, stats) {
  var c = frame('Suburb', {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 0, paddingY: 0, gap: 0, align: 'MIN', cross: 'MIN'
  })
  c.resize(216, 270)
  c.cornerRadius = 8; c.clipsContent = true
  c.fills = [solid('color/muted', 1)]
  c.strokes = [solid('color/border', 1)]; c.strokeWeight = 1; c.strokeAlign = 'INSIDE'

  var img = placeholder('Image', 216, 270, 'Suburb photo', 'color/muted-foreground', 0.35)
  img.cornerRadius = 0; img.strokes = []
  c.appendChild(img)

  var overlay = frame('Overlay', {
    direction: 'VERTICAL', paddingX: 16, paddingY: 16, gap: 2, align: 'MIN', cross: 'MIN'
  })
  overlay.resize(216, 120)
  overlay.fills = [solid('color/foreground', 0.55)]
  overlay.appendChild(makeText(region, 11, 'Regular', 'color/background', 0.8))
  overlay.appendChild(makeText(name, 18, 'Semi Bold', 'color/background', 1))
  overlay.appendChild(makeText(stats, 12, 'Regular', 'color/background', 0.9))
  // Must append to an auto-layout parent BEFORE setting layoutPositioning = ABSOLUTE.
  c.appendChild(overlay)
  overlay.layoutPositioning = 'ABSOLUTE'
  overlay.x = 0; overlay.y = 150
  return c
}

// ============================================================================
// Screens root + row + screen wrapper
// ============================================================================

function buildScreensRoot() {
  var f = frame(SCREENS_FRAME_NAME, {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'AUTO',
    paddingX: 80, paddingY: 80, gap: 80, align: 'MIN', cross: 'MIN'
  })
  f.fills = [solid('color/muted', 0.25)]
  return f
}

// Returns { section, items }. Callers append screen mockups to `items`, and append
// the whole `section` to the screens root.
function buildRow(title) {
  var section = frame(title, {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'AUTO',
    gap: 24, align: 'MIN', cross: 'MIN'
  })
  section.fills = []
  section.appendChild(makeText(title, 22, 'Semi Bold', 'color/foreground', 1))
  var items = frame('Items', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'AUTO',
    gap: 60, align: 'MIN', cross: 'MIN'
  })
  items.fills = []
  section.appendChild(items)
  return { section: section, items: items }
}

function screenFrame(title) {
  var outer = frame(title, {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'AUTO',
    gap: 12, align: 'MIN', cross: 'MIN'
  })
  outer.fills = []
  outer.appendChild(makeText(title, 16, 'Medium', 'color/foreground', 0.7))

  var screen = frame('Canvas', {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'FIXED',
    gap: 0, align: 'MIN', cross: 'MIN'
  })
  screen.resize(SCREEN_W, screen.height)
  screen.fills = [solid('color/background', 1)]
  screen.strokes = [solid('color/border', 1)]; screen.strokeWeight = 1; screen.strokeAlign = 'INSIDE'
  screen.cornerRadius = 14
  screen.clipsContent = true
  outer.appendChild(screen)

  return { outer: outer, canvas: screen }
}

function sectionPad(name, opts) {
  opts = opts || {}
  var f = frame(name, {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: opts.padX != null ? opts.padX : 48,
    paddingY: opts.padY != null ? opts.padY : 48,
    gap: opts.gap != null ? opts.gap : 24,
    align: 'MIN', cross: 'MIN'
  })
  stretch(f)
  f.fills = opts.bg ? [solid(opts.bg, opts.bgAlpha == null ? 1 : opts.bgAlpha)] : []
  if (opts.borderTop) {
    f.strokes = [solid('color/border', 1)]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE'
  }
  return f
}

// NL search pill — DESIGN_BRIEF §13 "AI bar as hero"
function nlSearchBar(width, height, placeholderText) {
  var bar = frame('NLSearch', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 16, paddingY: 0, gap: 12, align: 'MIN', cross: 'CENTER'
  })
  bar.resize(width, height); bar.cornerRadius = 999
  bar.fills = [solid('color/card', 1)]
  bar.strokes = [solid('color/border', 1)]; bar.strokeWeight = 1; bar.strokeAlign = 'INSIDE'
  bar.appendChild(iconSlot(16, 'color/primary', 1))
  var ph = makeText(placeholderText, height >= 60 ? 16 : 14, 'Regular', 'color/muted-foreground', 1)
  grow(ph); bar.appendChild(ph)
  var mic = frame('Mic', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
  mic.resize(height - 16, height - 16); mic.cornerRadius = 999
  mic.fills = [solid('color/muted', 1)]
  mic.appendChild(iconSlot(14, 'color/foreground', 0.7))
  bar.appendChild(mic)
  bar.appendChild(button('Search', 'default', height >= 60 ? 'default' : 'sm'))
  return bar
}

// Conventional filter row — SearchBar inline variant in real app
function filterRow() {
  var row = frame('Filters', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    gap: 10, align: 'MIN', cross: 'CENTER'
  })
  stretch(row); row.fills = []
  var fields = ['Suburb', 'Property type', 'Beds', 'Baths', 'Price range']
  for (var i = 0; i < fields.length; i++) {
    var f = frame('F', {
      direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
      paddingX: 10, paddingY: 0, gap: 8, align: 'SPACE_BETWEEN', cross: 'CENTER'
    })
    grow(f); f.resize(f.width, 36); f.cornerRadius = 8
    f.fills = [solid('color/background', 1)]
    f.strokes = [solid('color/input', 1)]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE'
    f.appendChild(makeText(fields[i], 13, 'Regular', 'color/muted-foreground', 1))
    var chev = figma.createPolygon()
    chev.pointCount = 3; chev.resize(8, 5); chev.rotation = 180
    chev.fills = [solid('color/muted-foreground', 1)]
    f.appendChild(chev)
    row.appendChild(f)
  }
  return row
}

// ============================================================================
// Screen: Home — PR-3.0
// ============================================================================

function buildHomeScreen() {
  var s = screenFrame('1 · Home (/)')
  var canvas = s.canvas
  canvas.appendChild(buildHeader(SCREEN_W))

  // Hero — gradient-ish tint (spec: "AI-forward hero", PR-3.0)
  var hero = sectionPad('Hero', { padY: 96, gap: 20, bg: 'color/primary', bgAlpha: 0.04 })
  hero.counterAxisAlignItems = 'CENTER'

  var heroInner = frame('HeroInner', {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'FIXED',
    gap: 20, align: 'CENTER', cross: 'CENTER'
  })
  heroInner.resize(880, heroInner.height); heroInner.fills = []

  // Pill: AI-powered property search
  var pill = frame('Pill', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 12, paddingY: 0, gap: 8, align: 'CENTER', cross: 'CENTER'
  })
  pill.resize(pill.width, 28); pill.cornerRadius = 999
  pill.fills = [solid('color/background', 0.6)]
  pill.strokes = [solid('color/border', 1)]; pill.strokeWeight = 1; pill.strokeAlign = 'INSIDE'
  pill.appendChild(iconSlot(12, 'color/primary', 1))
  pill.appendChild(makeText('AI-powered property search', 12, 'Medium', 'color/muted-foreground', 1))
  heroInner.appendChild(pill)

  // Headline (copy from real page.tsx)
  var h1 = makeText('Search properties by talking naturally', 56, 'Semi Bold', 'color/foreground', 1)
  h1.textAlignHorizontal = 'CENTER'
  wrapText(h1, 880)
  heroInner.appendChild(h1)

  var sub = makeText(
    'Skip the filter maze. Describe your dream home in plain English, or speak it aloud. Whitetail understands intent, surfaces the right suburb insights, and guides you all the way to settlement.',
    17, 'Regular', 'color/muted-foreground', 1
  )
  sub.textAlignHorizontal = 'CENTER'
  wrapText(sub, 720)
  heroInner.appendChild(sub)

  // NL search (large)
  var nlWrap = frame('NLWrap', { direction: 'HORIZONTAL', align: 'CENTER', cross: 'CENTER' })
  nlWrap.fills = []; stretch(nlWrap); nlWrap.paddingTop = 20
  nlWrap.appendChild(nlSearchBar(760, 64, 'Describe what you\u2019re looking for\u2026'))
  heroInner.appendChild(nlWrap)

  // Example prompts row (tonal helpers)
  var exWrap = frame('Ex', { direction: 'HORIZONTAL', gap: 8, align: 'CENTER', cross: 'CENTER' })
  exWrap.fills = []; stretch(exWrap)
  var exs = [
    '3-bed house near good schools under $1.5M',
    'beachfront apartment in Bondi',
    'family home with yard in Marrickville'
  ]
  for (var ei = 0; ei < exs.length; ei++) exWrap.appendChild(badge(exs[ei], 'outline'))
  heroInner.appendChild(exWrap)

  // Conventional filters card (real app wraps SearchBar in a bordered card with "Or use conventional filters")
  var convCard = frame('ConvCard', {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 20, paddingY: 16, gap: 12, align: 'MIN', cross: 'MIN'
  })
  convCard.resize(760, convCard.height); convCard.cornerRadius = 10
  convCard.fills = [solid('color/card', 1)]
  convCard.strokes = [solid('color/border', 1)]; convCard.strokeWeight = 1; convCard.strokeAlign = 'INSIDE'
  convCard.appendChild(makeText('Or use conventional filters', 12, 'Medium', 'color/muted-foreground', 1))
  convCard.appendChild(filterRow())
  heroInner.appendChild(convCard)

  hero.appendChild(heroInner)
  canvas.appendChild(hero)

  // Featured properties (6 cards — matches page.tsx slice(0,6), shown as 2 rows of 3)
  var feat = sectionPad('Featured', { padY: 64, gap: 28 })
  var featHead = frame('H', { direction: 'HORIZONTAL', align: 'SPACE_BETWEEN', cross: 'CENTER' })
  stretch(featHead); featHead.fills = []
  var titleCol = frame('T', { direction: 'VERTICAL', gap: 4, align: 'MIN', cross: 'MIN' })
  titleCol.fills = []
  titleCol.appendChild(makeText('Featured properties', 28, 'Semi Bold', 'color/foreground', 1))
  titleCol.appendChild(makeText('Hand-picked listings across Sydney\u2019s most in-demand suburbs.', 14, 'Regular', 'color/muted-foreground', 1))
  featHead.appendChild(titleCol)
  var viewAll = frame('VA', { direction: 'HORIZONTAL', gap: 6, align: 'CENTER', cross: 'CENTER' })
  viewAll.fills = []
  viewAll.appendChild(makeText('View all', 14, 'Medium', 'color/foreground', 1))
  viewAll.appendChild(iconSlot(12, 'color/foreground', 0.8))
  featHead.appendChild(viewAll)
  feat.appendChild(featHead)

  var listings = [
    ['1 Example Lane', 'Surry Hills, NSW 2010', '$1,650,000', 3, 2, 0],
    ['10 Sample Street, Unit 205', 'Surry Hills, NSW 2010', '$895,000', 1, 1, 0],
    ['3 Example Lane', 'Surry Hills, NSW 2010', '$2,250,000', 4, 3, 1],
    ['4 Example Lane', 'Marrickville, NSW 2204', '$1,485,000', 3, 2, 2],
    ['10 Sample Street', 'Marrickville, NSW 2204', '$1,125,000', 3, 1, 1],
    ['10 Sample Street', 'Bondi, NSW 2026', '$2,950,000', 4, 3, 2]
  ]
  for (var rr = 0; rr < 2; rr++) {
    var gRow = frame('R', { direction: 'HORIZONTAL', gap: 20, align: 'MIN', cross: 'MIN' })
    gRow.fills = []; stretch(gRow)
    for (var cc = 0; cc < 3; cc++) {
      var l = listings[rr * 3 + cc]
      var card1 = listingCard(l[0], l[1], l[2], l[3], l[4], l[5], 376)
      gRow.appendChild(card1)
    }
    feat.appendChild(gRow)
  }
  canvas.appendChild(feat)

  // Suburb highlights — muted strip, 5-col aspect 4/5 cards
  var subStrip = sectionPad('Suburbs', { padY: 64, gap: 28, bg: 'color/muted', bgAlpha: 0.4, borderTop: true })
  var subHead = frame('H', { direction: 'VERTICAL', gap: 4, align: 'MIN', cross: 'MIN' })
  subHead.fills = []
  subHead.appendChild(makeText('Explore suburbs', 28, 'Semi Bold', 'color/foreground', 1))
  subHead.appendChild(makeText('Growth trajectory, rental yield, school catchments, flood risk and liveability — all in one report card.', 14, 'Regular', 'color/muted-foreground', 1))
  subStrip.appendChild(subHead)

  var subRow = frame('SR', { direction: 'HORIZONTAL', gap: 16, align: 'MIN', cross: 'MIN' })
  subRow.fills = []; stretch(subRow)
  var subs = [
    ['Surry Hills', 'Inner City', 'Median $1.63M · 3.0% yield'],
    ['Marrickville', 'Inner West', 'Median $1.40M · 4.2% yield'],
    ['Bondi', 'Eastern Beaches', 'Median $2.95M · 2.7% yield'],
    ['Parramatta', 'Greater West', 'Median $985K · 4.8% yield'],
    ['Chatswood', 'North Shore', 'Median $1.85M · 3.4% yield']
  ]
  for (var sx = 0; sx < subs.length; sx++) subRow.appendChild(suburbCard(subs[sx][0], subs[sx][1], subs[sx][2]))
  subStrip.appendChild(subRow)
  canvas.appendChild(subStrip)

  // How it works — 3 features
  var hiw = sectionPad('HIW', { padY: 64, gap: 40, borderTop: true })
  var hiwHead = makeText('The AI co-pilot, built for property', 28, 'Semi Bold', 'color/foreground', 1)
  hiwHead.textAlignHorizontal = 'CENTER'; stretch(hiwHead)
  hiw.appendChild(hiwHead)

  var fRow = frame('FR', { direction: 'HORIZONTAL', gap: 32, align: 'MIN', cross: 'MIN' })
  fRow.fills = []; stretch(fRow)
  var feats = [
    ['Natural language search', 'Ask for a "3-bed house near good schools under $1.5M" — no filter gymnastics required.'],
    ['Voice mode', 'Talk to Whitetail like a knowledgeable local agent. It listens, understands, and responds.'],
    ['Suburb intelligence', 'Growth trends, yields, school catchments, flood risk and liveability — in one unified report card.']
  ]
  for (var fi = 0; fi < feats.length; fi++) {
    var fc = frame('F', { direction: 'VERTICAL', gap: 12, align: 'MIN', cross: 'MIN' })
    fc.fills = []; grow(fc)
    var iconBox = frame('I', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
    iconBox.resize(40, 40); iconBox.cornerRadius = 8
    iconBox.fills = [solid('color/primary', 0.1)]
    iconBox.appendChild(iconSlot(16, 'color/primary', 1))
    fc.appendChild(iconBox)
    fc.appendChild(makeText(feats[fi][0], 17, 'Semi Bold', 'color/foreground', 1))
    var d = makeText(feats[fi][1], 14, 'Regular', 'color/muted-foreground', 1)
    stretch(d); fc.appendChild(d)
    fRow.appendChild(fc)
  }
  hiw.appendChild(fRow)
  canvas.appendChild(hiw)

  canvas.appendChild(buildFooter(SCREEN_W))
  // Co-pilot floating button overlay
  canvas.appendChild(overlayCopilotButton(SCREEN_W))
  return s.outer
}

// ============================================================================
// Screen: Search — PR-3.2 + DESIGN_BRIEF §13 transparency chips
// ============================================================================

function buildSearchScreen() {
  var s = screenFrame('2 · Search results (/search)')
  var canvas = s.canvas
  canvas.appendChild(buildHeader(SCREEN_W))

  var body = sectionPad('Body', { padY: 32, gap: 24 })

  // NL search bar (smaller)
  var sbWrap = frame('SB', { direction: 'HORIZONTAL', align: 'CENTER', cross: 'CENTER' })
  sbWrap.fills = []; stretch(sbWrap)
  sbWrap.appendChild(nlSearchBar(720, 48, '3-bed house near good schools under $1.5M'))
  body.appendChild(sbWrap)

  // Transparency banner + removable parse chips
  var banner = frame('Banner', {
    direction: 'VERTICAL', paddingX: 20, paddingY: 14, gap: 10, align: 'MIN', cross: 'MIN'
  })
  stretch(banner); banner.cornerRadius = 10
  banner.fills = [solid('color/primary', 0.05)]
  banner.strokes = [solid('color/primary', 0.2)]; banner.strokeWeight = 1; banner.strokeAlign = 'INSIDE'
  var bRow = frame('BR', { direction: 'HORIZONTAL', gap: 8, align: 'MIN', cross: 'CENTER' })
  bRow.fills = []; stretch(bRow)
  bRow.appendChild(iconSlot(14, 'color/primary', 1))
  bRow.appendChild(makeText('I understood:', 13, 'Medium', 'color/foreground', 1))
  banner.appendChild(bRow)
  var chips = frame('Chips', { direction: 'HORIZONTAL', gap: 8, align: 'MIN', cross: 'CENTER' })
  chips.fills = []; stretch(chips)
  var parses = ['Inner West', '3+ beds', 'Under $1.5M', 'near schools']
  for (var ci = 0; ci < parses.length; ci++) chips.appendChild(removableChip(parses[ci]))
  banner.appendChild(chips)
  body.appendChild(banner)

  // Two-col: filter sidebar + results
  var twoCol = frame('2C', { direction: 'HORIZONTAL', gap: 24, align: 'MIN', cross: 'MIN' })
  stretch(twoCol); twoCol.fills = []

  var sidebar = card('Filters', { padX: 18, padY: 18, gap: 16 })
  sidebar.resize(268, sidebar.height); sidebar.counterAxisSizingMode = 'FIXED'
  sidebar.appendChild(makeText('Filters', 15, 'Semi Bold', 'color/foreground', 1))
  var groups = [
    ['Suburb', 'Inner West'],
    ['Property type', 'House, Terrace'],
    ['Bedrooms', '3+'],
    ['Bathrooms', 'Any'],
    ['Price range', 'Up to $1.5M']
  ]
  for (var gi = 0; gi < groups.length; gi++) {
    var grp = frame('G', { direction: 'VERTICAL', gap: 6, align: 'MIN', cross: 'MIN' })
    stretch(grp); grp.fills = []
    grp.appendChild(makeText(groups[gi][0], 12, 'Medium', 'color/muted-foreground', 1))
    var fld = frame('Fd', { direction: 'HORIZONTAL', paddingX: 10, paddingY: 8, align: 'SPACE_BETWEEN', cross: 'CENTER' })
    stretch(fld); fld.cornerRadius = 8
    fld.fills = [solid('color/background', 1)]
    fld.strokes = [solid('color/input', 1)]; fld.strokeWeight = 1; fld.strokeAlign = 'INSIDE'
    fld.appendChild(makeText(groups[gi][1], 13, 'Regular', 'color/foreground', 1))
    var chev = figma.createPolygon()
    chev.pointCount = 3; chev.resize(8, 5); chev.rotation = 180
    chev.fills = [solid('color/muted-foreground', 1)]
    fld.appendChild(chev)
    grp.appendChild(fld)
    sidebar.appendChild(grp)
  }
  var sep = rect(228, 1, 'color/border', 1); sidebar.appendChild(sep)
  sidebar.appendChild(button('Reset filters', 'outline', 'sm'))
  twoCol.appendChild(sidebar)

  // Results
  var results = frame('Res', { direction: 'VERTICAL', gap: 16, align: 'MIN', cross: 'MIN' })
  grow(results); results.fills = []
  var resHead = frame('H', { direction: 'HORIZONTAL', align: 'SPACE_BETWEEN', cross: 'CENTER' })
  stretch(resHead); resHead.fills = []
  resHead.appendChild(makeText('12 properties', 20, 'Semi Bold', 'color/foreground', 1))
  var sortRow = frame('S', { direction: 'HORIZONTAL', gap: 8, align: 'MIN', cross: 'CENTER' })
  sortRow.fills = []
  sortRow.appendChild(makeText('Sort', 13, 'Regular', 'color/muted-foreground', 1))
  sortRow.appendChild(badge('Relevance', 'secondary'))
  sortRow.appendChild(badge('Price', 'outline'))
  sortRow.appendChild(badge('Newest', 'outline'))
  resHead.appendChild(sortRow)
  results.appendChild(resHead)

  var rListings = [
    ['1 Example Lane', 'Surry Hills, NSW 2010', '$1,650,000', 3, 2, 0],
    ['4 Example Lane', 'Marrickville, NSW 2204', '$1,485,000', 3, 2, 2],
    ['10 Sample Street', 'Marrickville, NSW 2204', '$1,125,000', 3, 1, 1],
    ['3 Example Lane', 'Surry Hills, NSW 2010', '$2,250,000', 4, 3, 1],
    ['6 Example Lane', 'Marrickville, NSW 2204', '$1,695,000', 4, 2, 2],
    ['9 Example Lane', 'Surry Hills, NSW 2010', '$1,195,000', 2, 2, 0]
  ]
  for (var row = 0; row < 2; row++) {
    var gRow = frame('R', { direction: 'HORIZONTAL', gap: 16, align: 'MIN', cross: 'MIN' })
    gRow.fills = []; stretch(gRow)
    for (var col = 0; col < 3; col++) {
      var rl = rListings[row * 3 + col]
      var c1 = listingCard(rl[0], rl[1], rl[2], rl[3], rl[4], rl[5], 264)
      gRow.appendChild(c1)
    }
    results.appendChild(gRow)
  }
  twoCol.appendChild(results)
  body.appendChild(twoCol)

  canvas.appendChild(body)
  canvas.appendChild(buildFooter(SCREEN_W))
  canvas.appendChild(overlayCopilotButton(SCREEN_W))
  return s.outer
}

// ============================================================================
// Screen: Property detail — PR-3.5
// ============================================================================

function buildPropertyScreen() {
  var s = screenFrame('3 · Property detail (/property/[id])')
  var canvas = s.canvas
  canvas.appendChild(buildHeader(SCREEN_W))

  var body = sectionPad('Body', { padY: 32, gap: 28 })

  body.appendChild(makeText('Search / Surry Hills / 1 Example Lane', 13, 'Regular', 'color/muted-foreground', 1))

  // Gallery: 1 big + 2 small
  var gal = frame('Gallery', { direction: 'HORIZONTAL', gap: 12, align: 'MIN', cross: 'MIN' })
  gal.fills = []; stretch(gal)
  gal.appendChild(placeholder('Hero', 760, 440, 'Hero photo (exterior)', 'color/muted', 1))
  var small = frame('S', { direction: 'VERTICAL', gap: 12, align: 'MIN', cross: 'MIN' })
  small.fills = []
  small.appendChild(placeholder('A', 388, 214, 'Kitchen', 'color/muted', 1))
  small.appendChild(placeholder('B', 388, 214, 'Living', 'color/muted', 1))
  gal.appendChild(small)
  body.appendChild(gal)

  var twoCol = frame('2C', { direction: 'HORIZONTAL', gap: 40, align: 'MIN', cross: 'MIN' })
  stretch(twoCol); twoCol.fills = []

  // Left
  var left = frame('L', { direction: 'VERTICAL', gap: 24, align: 'MIN', cross: 'MIN' })
  left.fills = []; grow(left)

  var titleBlk = frame('T', { direction: 'VERTICAL', gap: 6, align: 'MIN', cross: 'MIN' })
  titleBlk.fills = []; stretch(titleBlk)
  titleBlk.appendChild(makeText('Surry Hills, NSW 2010', 13, 'Regular', 'color/muted-foreground', 1))
  titleBlk.appendChild(makeText('1 Example Lane', 36, 'Semi Bold', 'color/foreground', 1))
  var priceRow = frame('P', { direction: 'HORIZONTAL', gap: 12, align: 'MIN', cross: 'CENTER' })
  priceRow.fills = []
  priceRow.appendChild(makeText('$1,650,000', 30, 'Semi Bold', 'color/primary', 1))
  priceRow.appendChild(badge('Terrace', 'secondary'))
  titleBlk.appendChild(priceRow)
  left.appendChild(titleBlk)

  var specs = card('Specs', { padX: 20, padY: 20, gap: 0 })
  specs.layoutMode = 'HORIZONTAL'; stretch(specs)
  var items = [['3', 'Beds'], ['2', 'Baths'], ['0', 'Parking'], ['112 m²', 'Land']]
  for (var si = 0; si < items.length; si++) {
    var sc = frame('S', { direction: 'VERTICAL', gap: 4, align: 'MIN', cross: 'MIN' })
    sc.fills = []; grow(sc)
    sc.appendChild(makeText(items[si][0], 22, 'Semi Bold', 'color/foreground', 1))
    sc.appendChild(makeText(items[si][1], 12, 'Regular', 'color/muted-foreground', 1))
    specs.appendChild(sc)
  }
  left.appendChild(specs)

  var descBlk = frame('D', { direction: 'VERTICAL', gap: 10, align: 'MIN', cross: 'MIN' })
  descBlk.fills = []; stretch(descBlk)
  descBlk.appendChild(makeText('About this property', 20, 'Semi Bold', 'color/foreground', 1))
  var p = makeText(
    'Beautifully restored Victorian terrace in the heart of Surry Hills. Sunlit courtyard, polished floorboards, renovated kitchen with stone benchtops, and walking distance to Crown Street caf\u00E9s and Central Station.',
    14, 'Regular', 'color/foreground', 1
  )
  stretch(p); descBlk.appendChild(p)
  left.appendChild(descBlk)

  var featsBlk = frame('F', { direction: 'VERTICAL', gap: 10, align: 'MIN', cross: 'MIN' })
  featsBlk.fills = []; stretch(featsBlk)
  featsBlk.appendChild(makeText('Features', 20, 'Semi Bold', 'color/foreground', 1))
  var featWrap = frame('W', { direction: 'HORIZONTAL', gap: 8, align: 'MIN', cross: 'MIN' })
  featWrap.fills = []; stretch(featWrap)
  var fList = ['courtyard', 'renovated kitchen', 'polished floorboards', 'north-facing', 'close to transport']
  for (var fi2 = 0; fi2 < fList.length; fi2++) featWrap.appendChild(badge(fList[fi2], 'secondary'))
  featsBlk.appendChild(featWrap)
  left.appendChild(featsBlk)

  // Suburb cross-link card (PR-3.5)
  var sCross = frame('SC', {
    direction: 'HORIZONTAL', paddingX: 20, paddingY: 18, gap: 16, align: 'MIN', cross: 'CENTER'
  })
  stretch(sCross); sCross.cornerRadius = 12
  sCross.fills = [solid('color/primary', 0.05)]
  sCross.strokes = [solid('color/primary', 0.2)]; sCross.strokeWeight = 1; sCross.strokeAlign = 'INSIDE'
  var spIc = frame('I', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
  spIc.resize(40, 40); spIc.cornerRadius = 999; spIc.fills = [solid('color/primary', 0.15)]
  spIc.appendChild(iconSlot(16, 'color/primary', 1))
  sCross.appendChild(spIc)
  var spT = frame('T', { direction: 'VERTICAL', gap: 2, align: 'MIN', cross: 'MIN' })
  spT.fills = []; grow(spT)
  spT.appendChild(makeText('Want to see what this suburb looks like?', 15, 'Semi Bold', 'color/foreground', 1))
  spT.appendChild(makeText('Median $1.63M · 3.0% yield · Liveability 88/100', 13, 'Regular', 'color/muted-foreground', 1))
  sCross.appendChild(spT)
  sCross.appendChild(button('Suburb report', 'default', 'default'))
  left.appendChild(sCross)

  // Similar listings (required by DESIGN_BRIEF §5)
  var sim = frame('Sim', { direction: 'VERTICAL', gap: 14, align: 'MIN', cross: 'MIN' })
  sim.fills = []; stretch(sim)
  sim.appendChild(makeText('More in Surry Hills', 20, 'Semi Bold', 'color/foreground', 1))
  var simRow = frame('SR', { direction: 'HORIZONTAL', gap: 16, align: 'MIN', cross: 'MIN' })
  simRow.fills = []; stretch(simRow)
  var sims = [
    ['3 Example Lane', 'Surry Hills', '$2,250,000', 4, 3, 1],
    ['10 Sample Street', 'Surry Hills', '$895,000', 1, 1, 0],
    ['9 Example Lane', 'Surry Hills', '$1,195,000', 2, 2, 0]
  ]
  for (var mi = 0; mi < sims.length; mi++) {
    var sm = sims[mi]
    simRow.appendChild(listingCard(sm[0], sm[1], sm[2], sm[3], sm[4], sm[5], 240))
  }
  sim.appendChild(simRow)
  left.appendChild(sim)

  twoCol.appendChild(left)

  // Right sidebar (sticky agent card)
  var right = frame('R', { direction: 'VERTICAL', gap: 16, align: 'MIN', cross: 'MIN' })
  right.fills = []; right.resize(320, right.height); right.counterAxisSizingMode = 'FIXED'
  var agent = card('Agent', { padX: 20, padY: 20, gap: 14 })
  stretch(agent)
  var ahead = frame('H', { direction: 'HORIZONTAL', gap: 12, align: 'MIN', cross: 'CENTER' })
  ahead.fills = []; stretch(ahead)
  var av = rect(48, 48, 'color/muted', 1); av.cornerRadius = 999
  ahead.appendChild(av)
  var ainfo = frame('I', { direction: 'VERTICAL', gap: 2, align: 'MIN', cross: 'MIN' })
  ainfo.fills = []; grow(ainfo)
  ainfo.appendChild(makeText('Sample Contact 4', 15, 'Semi Bold', 'color/foreground', 1))
  ainfo.appendChild(makeText('Ray White Surry Hills', 12, 'Regular', 'color/muted-foreground', 1))
  ahead.appendChild(ainfo)
  agent.appendChild(ahead)
  var bio = makeText('12 years in inner-city Sydney. Specialises in terraces and warehouse conversions.', 13, 'Regular', 'color/muted-foreground', 1)
  stretch(bio); agent.appendChild(bio)
  var phoneBtn = button('Call agent', 'default', 'default'); stretch(phoneBtn); agent.appendChild(phoneBtn)
  var emailBtn = button('Email agent', 'outline', 'default'); stretch(emailBtn); agent.appendChild(emailBtn)
  var sep2 = rect(280, 1, 'color/border', 1); agent.appendChild(sep2)
  agent.appendChild(makeText('Listed 5 April 2026', 12, 'Regular', 'color/muted-foreground', 1))
  right.appendChild(agent)
  twoCol.appendChild(right)

  body.appendChild(twoCol)
  canvas.appendChild(body)
  canvas.appendChild(buildFooter(SCREEN_W))
  canvas.appendChild(overlayCopilotButton(SCREEN_W))
  return s.outer
}

// ============================================================================
// Screen: Suburb — 3 tab variants (Overview / Schools / Flood Risk)
// ============================================================================

function buildSuburbScreen(activeTab) {
  var s = screenFrame('4 · Suburb profile · ' + activeTab + ' (/suburb/surry-hills)')
  var canvas = s.canvas
  canvas.appendChild(buildHeader(SCREEN_W))

  // Hero with overlay (non-auto-layout canvas so we can place the photo label at top-left)
  var hero = canvasFrame('Hero', SCREEN_W, 320, 'color/muted-foreground', 0.4)
  stretch(hero); hero.counterAxisSizingMode = 'FIXED'
  var heroLbl = makeText('Suburb hero photo', 11, 'Medium', 'color/background', 0.5)
  heroLbl.x = 48; heroLbl.y = 20
  hero.appendChild(heroLbl)
  var heroRegion = makeText('Inner City · 2010', 13, 'Medium', 'color/background', 0.9)
  heroRegion.x = 48; heroRegion.y = 320 - 48 - 56
  hero.appendChild(heroRegion)
  var heroTitle = makeText('Surry Hills', 44, 'Bold', 'color/background', 1)
  heroTitle.x = 48; heroTitle.y = 320 - 48 - 48
  hero.appendChild(heroTitle)
  canvas.appendChild(hero)

  var body = sectionPad('Body', { padY: 32, gap: 24 })

  // Breadcrumb
  body.appendChild(makeText('Home / Search / Surry Hills', 13, 'Regular', 'color/muted-foreground', 1))

  // Stats pill bar
  var stats = card('Stats', { padX: 24, padY: 20, gap: 0 })
  stats.layoutMode = 'HORIZONTAL'; stretch(stats)
  var statItems = [
    ['Median price', '$1.63M', null],
    ['Median rent', '$950/wk', null],
    ['Gross yield', '3.0%', null],
    ['Liveability', '88/100', null],
    ['Flood risk', 'Low', 'secondary']
  ]
  for (var si3 = 0; si3 < statItems.length; si3++) {
    var sb = frame('S', { direction: 'VERTICAL', gap: 4, align: 'MIN', cross: 'MIN' })
    sb.fills = []; grow(sb)
    sb.appendChild(makeText(statItems[si3][0], 12, 'Medium', 'color/muted-foreground', 1))
    if (statItems[si3][2]) sb.appendChild(badge(statItems[si3][1], statItems[si3][2]))
    else sb.appendChild(makeText(statItems[si3][1], 24, 'Semi Bold', 'color/foreground', 1))
    stats.appendChild(sb)
  }
  body.appendChild(stats)

  // Tabs (exactly 3 per SuburbTabs.tsx)
  var tabBar = frame('Tabs', { direction: 'HORIZONTAL', gap: 0, align: 'MIN', cross: 'CENTER' })
  stretch(tabBar); tabBar.fills = []
  tabBar.strokes = [solid('color/border', 1)]; tabBar.strokeWeight = 1
  tabBar.strokeAlign = 'INSIDE'
  tabBar.strokeTopWeight = 0; tabBar.strokeLeftWeight = 0; tabBar.strokeRightWeight = 0
  tabBar.strokeBottomWeight = 1
  var tabNames = ['Overview', 'Schools', 'Flood Risk']
  for (var ti = 0; ti < tabNames.length; ti++) {
    var tab = frame('T', { direction: 'HORIZONTAL', paddingX: 16, paddingY: 10, align: 'CENTER', cross: 'CENTER' })
    tab.fills = []
    if (tabNames[ti] === activeTab) {
      tab.strokes = [solid('color/primary', 1)]; tab.strokeWeight = 2
      tab.strokeAlign = 'INSIDE'
      tab.strokeTopWeight = 0; tab.strokeLeftWeight = 0; tab.strokeRightWeight = 0
      tab.strokeBottomWeight = 2
    }
    tab.appendChild(makeText(
      tabNames[ti], 14, 'Medium',
      tabNames[ti] === activeTab ? 'color/foreground' : 'color/muted-foreground', 1
    ))
    tabBar.appendChild(tab)
  }
  body.appendChild(tabBar)

  // Tab content
  if (activeTab === 'Overview') body.appendChild(buildSuburbOverviewTab())
  else if (activeTab === 'Schools') body.appendChild(buildSuburbSchoolsTab())
  else body.appendChild(buildSuburbFloodTab())

  // Listings in suburb (shown under tabs per page layout)
  var lHead = frame('LH', { direction: 'HORIZONTAL', align: 'SPACE_BETWEEN', cross: 'CENTER' })
  stretch(lHead); lHead.fills = []; lHead.paddingTop = 16
  lHead.appendChild(makeText('Properties in Surry Hills', 22, 'Semi Bold', 'color/foreground', 1))
  var va = frame('VA', { direction: 'HORIZONTAL', gap: 6, align: 'CENTER', cross: 'CENTER' })
  va.fills = []
  va.appendChild(makeText('View all', 14, 'Medium', 'color/primary', 1))
  lHead.appendChild(va)
  body.appendChild(lHead)

  var lRow = frame('LR', { direction: 'HORIZONTAL', gap: 20, align: 'MIN', cross: 'MIN' })
  lRow.fills = []; stretch(lRow)
  var sLs = [
    ['1 Example Lane', 'Surry Hills', '$1,650,000', 3, 2, 0],
    ['10 Sample Street', 'Surry Hills', '$895,000', 1, 1, 0],
    ['3 Example Lane', 'Surry Hills', '$2,250,000', 4, 3, 1]
  ]
  for (var sli = 0; sli < sLs.length; sli++) {
    var sl = sLs[sli]
    lRow.appendChild(listingCard(sl[0], sl[1], sl[2], sl[3], sl[4], sl[5], 364))
  }
  body.appendChild(lRow)

  canvas.appendChild(body)
  canvas.appendChild(buildFooter(SCREEN_W))
  canvas.appendChild(overlayCopilotButton(SCREEN_W))
  return s.outer
}

function buildSuburbOverviewTab() {
  var wrap = frame('Overview', { direction: 'VERTICAL', gap: 16, align: 'MIN', cross: 'MIN' })
  stretch(wrap); wrap.fills = []; wrap.paddingTop = 8

  // GrowthChart — Recharts line (full width)
  var gc = card('GrowthChart', { padX: 20, padY: 20, gap: 12 })
  stretch(gc)
  var gcHead = frame('H', { direction: 'HORIZONTAL', align: 'SPACE_BETWEEN', cross: 'CENTER' })
  stretch(gcHead); gcHead.fills = []
  gcHead.appendChild(makeText('Median price · 5-year trajectory', 14, 'Semi Bold', 'color/foreground', 1))
  gcHead.appendChild(makeText('+23% since 2021', 12, 'Medium', 'color/accent', 1))
  gc.appendChild(gcHead)

  // Stylised line chart (non-auto-layout canvas for absolute positioning)
  var chart = canvasFrame('Chart', 1000, 220, 'color/muted', 0.3)
  chart.cornerRadius = 6; chart.clipsContent = false
  // Axis gridlines
  for (var gl = 0; gl < 4; gl++) {
    var line = rect(1000, 1, 'color/border', 0.6); line.x = 0; line.y = 40 + gl * 44
    chart.appendChild(line)
  }
  // Data points — 6 years, values derived from seed data (1320k → 1625k)
  var points = [1320, 1395, 1445, 1520, 1580, 1625]
  var minV = 1300, maxV = 1650
  var pad = 20
  var w = 1000 - pad * 2
  var h = 220 - pad * 2
  var pts = []
  for (var pi = 0; pi < points.length; pi++) {
    var x = pad + (pi / (points.length - 1)) * w
    var y = pad + (1 - (points[pi] - minV) / (maxV - minV)) * h
    pts.push({ x: x, y: y })
  }
  // Line segments
  for (var sgi = 0; sgi < pts.length - 1; sgi++) {
    var a = pts[sgi], b = pts[sgi + 1]
    var dx = b.x - a.x, dy = b.y - a.y
    var len = Math.sqrt(dx * dx + dy * dy)
    var ang = Math.atan2(dy, dx) * 180 / Math.PI
    var seg = rect(len, 2.5, 'color/chart-1', 1); seg.cornerRadius = 2
    seg.x = a.x; seg.y = a.y - 1.25
    seg.rotation = ang
    chart.appendChild(seg)
  }
  // Data points
  for (var di = 0; di < pts.length; di++) {
    var dot = figma.createEllipse(); dot.resize(8, 8)
    dot.fills = [solid('color/chart-1', 1)]
    dot.strokes = [solid('color/background', 1)]; dot.strokeWeight = 2
    dot.x = pts[di].x - 4; dot.y = pts[di].y - 4
    chart.appendChild(dot)
  }
  // X-axis labels
  var years = ['2021', '2022', '2023', '2024', '2025', '2026']
  for (var yi = 0; yi < years.length; yi++) {
    var lbl = makeText(years[yi], 11, 'Regular', 'color/muted-foreground', 1)
    lbl.x = pts[yi].x - 14; lbl.y = 220 - 14
    chart.appendChild(lbl)
  }
  // Y-axis labels
  var yLabels = ['$1.65M', '$1.50M', '$1.35M']
  for (var yli = 0; yli < yLabels.length; yli++) {
    var yl = makeText(yLabels[yli], 11, 'Regular', 'color/muted-foreground', 1)
    yl.x = 4; yl.y = 40 + yli * 44 - 6
    chart.appendChild(yl)
  }
  gc.appendChild(chart)
  wrap.appendChild(gc)

  // 2-col grid: RentalYieldCard, LiveabilityScore
  var grid = frame('Grid', { direction: 'HORIZONTAL', gap: 16, align: 'MIN', cross: 'MIN' })
  stretch(grid); grid.fills = []

  // RentalYieldCard (big number + median rent)
  var ry = card('RentalYield', { padX: 20, padY: 20, gap: 12 })
  grow(ry)
  ry.appendChild(makeText('Rental yield', 14, 'Semi Bold', 'color/foreground', 1))
  var yRow = frame('Y', { direction: 'HORIZONTAL', gap: 24, align: 'MIN', cross: 'CENTER' })
  yRow.fills = []; stretch(yRow)
  var ybig = frame('B', { direction: 'VERTICAL', gap: 2, align: 'MIN', cross: 'MIN' })
  ybig.fills = []
  var ytxt = frame('T', { direction: 'HORIZONTAL', gap: 4, align: 'MIN', cross: 'BASELINE' })
  ytxt.fills = []
  ytxt.appendChild(makeText('3.0', 52, 'Bold', 'color/chart-2', 1))
  ytxt.appendChild(makeText('%', 28, 'Semi Bold', 'color/chart-2', 1))
  ybig.appendChild(ytxt)
  ybig.appendChild(makeText('gross yield', 12, 'Regular', 'color/muted-foreground', 1))
  yRow.appendChild(ybig)
  var ysmall = frame('S', { direction: 'VERTICAL', gap: 2, align: 'MIN', cross: 'MIN' })
  ysmall.fills = []; grow(ysmall)
  ysmall.appendChild(makeText('Median rent', 12, 'Medium', 'color/muted-foreground', 1))
  ysmall.appendChild(makeText('$950 / week', 18, 'Semi Bold', 'color/foreground', 1))
  ysmall.appendChild(makeText('Median price', 12, 'Medium', 'color/muted-foreground', 1))
  ysmall.appendChild(makeText('$1.63M', 18, 'Semi Bold', 'color/foreground', 1))
  yRow.appendChild(ysmall)
  ry.appendChild(yRow)
  grid.appendChild(ry)

  // LiveabilityScore — bar chart 4 bars
  var lv = card('Liveability', { padX: 20, padY: 20, gap: 16 })
  grow(lv)
  var lvHead = frame('H', { direction: 'HORIZONTAL', align: 'SPACE_BETWEEN', cross: 'CENTER' })
  stretch(lvHead); lvHead.fills = []
  lvHead.appendChild(makeText('Liveability', 14, 'Semi Bold', 'color/foreground', 1))
  var lvBig = frame('B', { direction: 'HORIZONTAL', gap: 2, align: 'CENTER', cross: 'BASELINE' })
  lvBig.fills = []
  lvBig.appendChild(makeText('88', 24, 'Bold', 'color/foreground', 1))
  lvBig.appendChild(makeText('/100', 12, 'Regular', 'color/muted-foreground', 1))
  lvHead.appendChild(lvBig)
  lv.appendChild(lvHead)

  var bars = frame('Bars', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'SPACE_BETWEEN', cross: 'MAX' })
  bars.resize(400, 160); bars.fills = []; stretch(bars)
  var lvItems = [
    { name: 'Transport', v: 92, color: 'color/chart-1' },
    { name: 'Dining', v: 95, color: 'color/chart-2' },
    { name: 'Parks', v: 78, color: 'color/chart-3' },
    { name: 'Safety', v: 85, color: 'color/chart-4' }
  ]
  for (var bi = 0; bi < lvItems.length; bi++) {
    var colWrap = frame('C', { direction: 'VERTICAL', gap: 6, align: 'MAX', cross: 'CENTER' })
    colWrap.fills = []; grow(colWrap)
    var bar = rect(40, Math.round(lvItems[bi].v * 1.2), lvItems[bi].color, 1)
    bar.cornerRadius = 4
    colWrap.appendChild(bar)
    colWrap.appendChild(makeText(lvItems[bi].name, 11, 'Regular', 'color/muted-foreground', 1))
    bars.appendChild(colWrap)
  }
  lv.appendChild(bars)
  grid.appendChild(lv)

  wrap.appendChild(grid)
  return wrap
}

function buildSuburbSchoolsTab() {
  var wrap = frame('Schools', { direction: 'VERTICAL', gap: 16, align: 'MIN', cross: 'MIN' })
  stretch(wrap); wrap.fills = []; wrap.paddingTop = 8

  // Map (h-72 in real app = 288px) — canvas for manual pin placement
  var mapCard = canvasFrame('Map', SCREEN_W - 96, 288, 'color/muted', 0.6)
  stretch(mapCard)
  mapCard.cornerRadius = 8; mapCard.clipsContent = true
  mapCard.strokes = [solid('color/border', 1)]; mapCard.strokeWeight = 1; mapCard.strokeAlign = 'INSIDE'
  // Map label
  var mapLbl = makeText('Mapbox: school catchment map (SchoolMap.tsx)', 11, 'Medium', 'color/muted-foreground', 1)
  mapLbl.x = 16; mapLbl.y = 14
  mapCard.appendChild(mapLbl)
  // School pins (approx positions)
  var pins = [
    { x: 220, y: 80, type: 'primary', rating: '8' },
    { x: 420, y: 160, type: 'primary', rating: '7' },
    { x: 720, y: 100, type: 'secondary', rating: '9' },
    { x: 920, y: 200, type: 'secondary', rating: '6' }
  ]
  for (var pi = 0; pi < pins.length; pi++) {
    var pin = figma.createEllipse()
    pin.resize(22, 22)
    var pinColor = pins[pi].type === 'primary' ? 'color/chart-2' : 'color/chart-1'
    pin.fills = [solid(pinColor, 1)]
    pin.strokes = [solid('color/background', 1)]; pin.strokeWeight = 2
    pin.x = pins[pi].x; pin.y = pins[pi].y
    mapCard.appendChild(pin)
    var rl = makeText(pins[pi].rating, 10, 'Bold', 'color/background', 1)
    rl.x = pins[pi].x + 7; rl.y = pins[pi].y + 5
    mapCard.appendChild(rl)
  }
  wrap.appendChild(mapCard)

  // School list
  var listWrap = frame('List', { direction: 'VERTICAL', gap: 8, align: 'MIN', cross: 'MIN' })
  stretch(listWrap); listWrap.fills = []
  var schools = [
    ['Bourke Street Public School', 'primary school', '8/10'],
    ['Crown Street Public School', 'primary school', '7/10'],
    ['Sydney Boys High School', 'secondary school', '9/10'],
    ['Sydney Girls High School', 'secondary school', '9/10']
  ]
  for (var sci = 0; sci < schools.length; sci++) {
    var row = frame('Row', {
      direction: 'HORIZONTAL', paddingX: 16, paddingY: 12, align: 'SPACE_BETWEEN', cross: 'CENTER'
    })
    stretch(row); row.cornerRadius = 8
    row.fills = [solid('color/card', 1)]
    row.strokes = [solid('color/border', 1)]; row.strokeWeight = 1; row.strokeAlign = 'INSIDE'
    var lhs = frame('L', { direction: 'HORIZONTAL', gap: 12, align: 'MIN', cross: 'CENTER' })
    lhs.fills = []
    lhs.appendChild(iconSlot(18, 'color/muted-foreground', 0.8))
    var nb = frame('N', { direction: 'VERTICAL', gap: 0, align: 'MIN', cross: 'MIN' })
    nb.fills = []
    nb.appendChild(makeText(schools[sci][0], 14, 'Medium', 'color/foreground', 1))
    nb.appendChild(makeText(schools[sci][1], 12, 'Regular', 'color/muted-foreground', 1))
    lhs.appendChild(nb)
    row.appendChild(lhs)
    row.appendChild(badge(schools[sci][2], 'secondary'))
    listWrap.appendChild(row)
  }
  wrap.appendChild(listWrap)

  // Legend
  var legend = frame('Legend', { direction: 'HORIZONTAL', gap: 16, align: 'MIN', cross: 'CENTER' })
  legend.fills = []; stretch(legend); legend.paddingTop = 4
  var primDot = figma.createEllipse(); primDot.resize(10, 10); primDot.fills = [solid('color/chart-2', 1)]
  var secDot = figma.createEllipse(); secDot.resize(10, 10); secDot.fills = [solid('color/chart-1', 1)]
  var legP = frame('Lp', { direction: 'HORIZONTAL', gap: 6, align: 'CENTER', cross: 'CENTER' })
  legP.fills = []; legP.appendChild(primDot); legP.appendChild(makeText('Primary', 12, 'Regular', 'color/muted-foreground', 1))
  legend.appendChild(legP)
  var legS = frame('Ls', { direction: 'HORIZONTAL', gap: 6, align: 'CENTER', cross: 'CENTER' })
  legS.fills = []; legS.appendChild(secDot); legS.appendChild(makeText('Secondary', 12, 'Regular', 'color/muted-foreground', 1))
  legend.appendChild(legS)
  wrap.appendChild(legend)

  return wrap
}

function buildSuburbFloodTab() {
  var wrap = frame('Flood', { direction: 'VERTICAL', gap: 16, align: 'MIN', cross: 'MIN' })
  stretch(wrap); wrap.fills = []; wrap.paddingTop = 8

  // Risk level card
  var risk = frame('Risk', {
    direction: 'HORIZONTAL', paddingX: 16, paddingY: 16, gap: 14, align: 'MIN', cross: 'CENTER'
  })
  stretch(risk); risk.cornerRadius = 8
  risk.fills = [solid('color/card', 1)]
  risk.strokes = [solid('color/border', 1)]; risk.strokeWeight = 1; risk.strokeAlign = 'INSIDE'
  risk.appendChild(iconSlot(20, 'color/muted-foreground', 0.8))
  var riskText = frame('T', { direction: 'VERTICAL', gap: 6, align: 'MIN', cross: 'MIN' })
  riskText.fills = []; grow(riskText)
  riskText.appendChild(makeText('Flood risk level', 14, 'Medium', 'color/foreground', 1))
  riskText.appendChild(badge('Low', 'secondary'))
  risk.appendChild(riskText)
  wrap.appendChild(risk)

  // Map (h-80 in real app = 320px) — canvas for absolute zone polygons
  var mapCard = canvasFrame('Map', SCREEN_W - 96, 320, 'color/muted', 0.6)
  stretch(mapCard)
  mapCard.cornerRadius = 8; mapCard.clipsContent = true
  mapCard.strokes = [solid('color/border', 1)]; mapCard.strokeWeight = 1; mapCard.strokeAlign = 'INSIDE'
  var mapLbl = makeText('Mapbox: flood-zone GeoJSON overlay (FloodMap.tsx)', 11, 'Medium', 'color/muted-foreground', 1)
  mapLbl.x = 16; mapLbl.y = 14
  mapCard.appendChild(mapLbl)

  // Zone polygons (stylised)
  var z1 = rect(260, 120, 'color/chart-2', 0.35); z1.x = 320; z1.y = 50
  z1.cornerRadius = 20; z1.strokes = [solid('color/chart-2', 1)]; z1.strokeWeight = 1.5
  mapCard.appendChild(z1)
  var z2 = rect(180, 90, 'color/chart-3', 0.4); z2.x = 700; z2.y = 140
  z2.cornerRadius = 16; z2.strokes = [solid('color/chart-3', 1)]; z2.strokeWeight = 1.5
  mapCard.appendChild(z2)
  var z3 = rect(120, 80, 'color/chart-5', 0.35); z3.x = 900; z3.y = 80
  z3.cornerRadius = 14; z3.strokes = [solid('color/chart-5', 1)]; z3.strokeWeight = 1.5
  mapCard.appendChild(z3)

  // Legend in-map
  var legBox = frame('Leg', {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'AUTO',
    paddingX: 10, paddingY: 8, gap: 4, align: 'MIN', cross: 'MIN'
  })
  legBox.x = 16; legBox.y = 240
  legBox.fills = [solid('color/background', 0.95)]
  legBox.strokes = [solid('color/border', 1)]; legBox.strokeWeight = 1
  legBox.cornerRadius = 6
  var legItems = [['Low', 'color/chart-2'], ['Medium', 'color/chart-3'], ['High', 'color/chart-5']]
  for (var li = 0; li < legItems.length; li++) {
    var lr = frame('LR', { direction: 'HORIZONTAL', gap: 6, align: 'CENTER', cross: 'CENTER' })
    lr.fills = []
    var sw = rect(10, 10, legItems[li][1], 0.5); sw.cornerRadius = 2
    sw.strokes = [solid(legItems[li][1], 1)]; sw.strokeWeight = 1
    lr.appendChild(sw)
    lr.appendChild(makeText(legItems[li][0], 11, 'Regular', 'color/foreground', 1))
    legBox.appendChild(lr)
  }
  mapCard.appendChild(legBox)

  wrap.appendChild(mapCard)
  return wrap
}

// ============================================================================
// Screen: Loan calculator — PR-3.11
// ============================================================================

function buildLoanCalcScreen() {
  var s = screenFrame('5 · Loan calculator (/tools/loan-calculator)')
  var canvas = s.canvas
  canvas.appendChild(buildHeader(SCREEN_W))

  var body = sectionPad('Body', { padY: 48, gap: 24 })

  var title = frame('T', { direction: 'VERTICAL', gap: 4, align: 'MIN', cross: 'MIN' })
  title.fills = []; stretch(title)
  title.appendChild(makeText('Loan calculator', 28, 'Semi Bold', 'color/foreground', 1))
  title.appendChild(makeText('Indicative repayments only \u2014 not financial advice.', 14, 'Regular', 'color/muted-foreground', 1))
  body.appendChild(title)

  var inputs = card('Inputs', { padX: 24, padY: 24, gap: 24 })
  stretch(inputs)
  inputs.appendChild(makeText('Your scenario', 16, 'Semi Bold', 'color/foreground', 1))

  var fields = [
    ['Property price', '$1,650,000', '$300k — $5M', 0.32],
    ['Deposit', '20% ($330,000)', '5% — 50%', 0.33],
    ['Interest rate', '6.5% p.a.', '2% — 12%', 0.45],
    ['Loan term', '30 years', '5 — 30', 1.0]
  ]
  for (var r = 0; r < 2; r++) {
    var row = frame('R', { direction: 'HORIZONTAL', gap: 32, align: 'MIN', cross: 'MIN' })
    row.fills = []; stretch(row)
    for (var c = 0; c < 2; c++) {
      var fp = fields[r * 2 + c]
      var fc = frame('F', { direction: 'VERTICAL', gap: 10, align: 'MIN', cross: 'MIN' })
      fc.fills = []; grow(fc)
      var head = frame('H', { direction: 'HORIZONTAL', align: 'SPACE_BETWEEN', cross: 'CENTER' })
      stretch(head); head.fills = []
      head.appendChild(makeText(fp[0], 13, 'Medium', 'color/muted-foreground', 1))
      head.appendChild(makeText(fp[1], 16, 'Semi Bold', 'color/foreground', 1))
      fc.appendChild(head)
      var slW = 460
      var sl = frame('S', { direction: 'HORIZONTAL', align: 'MIN', cross: 'CENTER' })
      sl.resize(slW, 16); sl.fills = []; sl.clipsContent = false; stretch(sl)
      var track = rect(slW, 4, 'color/muted', 1); track.cornerRadius = 999
      track.x = 0; track.y = 6; sl.appendChild(track)
      var fillBar = rect(Math.max(4, slW * fp[3]), 4, 'color/primary', 1); fillBar.cornerRadius = 999
      fillBar.x = 0; fillBar.y = 6; sl.appendChild(fillBar)
      var thumb = figma.createEllipse()
      thumb.resize(14, 14)
      thumb.fills = [solid('color/background', 1)]
      thumb.strokes = [solid('color/primary', 1)]; thumb.strokeWeight = 2
      thumb.x = Math.max(0, slW * fp[3] - 7); thumb.y = 1
      sl.appendChild(thumb)
      fc.appendChild(sl)
      fc.appendChild(makeText(fp[2], 11, 'Regular', 'color/muted-foreground', 1))
      row.appendChild(fc)
    }
    inputs.appendChild(row)
  }
  body.appendChild(inputs)

  var out = card('Output', { padX: 32, padY: 32, gap: 16 })
  stretch(out); out.counterAxisAlignItems = 'CENTER'
  out.appendChild(makeText('MONTHLY REPAYMENT', 11, 'Medium', 'color/muted-foreground', 1))
  out.appendChild(makeText('$8,247', 60, 'Bold', 'color/primary', 1))
  out.appendChild(makeText('per month', 13, 'Regular', 'color/muted-foreground', 1))
  var outSep = rect(600, 1, 'color/border', 1); out.appendChild(outSep)
  var outStats = frame('OS', { direction: 'HORIZONTAL', gap: 0, align: 'MIN', cross: 'MIN' })
  outStats.fills = []; stretch(outStats)
  var oItems = [
    ['Loan amount', '$1,320,000'],
    ['Total repaid', '$2,968,920'],
    ['Total interest', '$1,648,920']
  ]
  for (var oi = 0; oi < oItems.length; oi++) {
    var oc = frame('O', { direction: 'VERTICAL', gap: 4, align: 'CENTER', cross: 'CENTER' })
    oc.fills = []; grow(oc)
    oc.appendChild(makeText(oItems[oi][0], 12, 'Medium', 'color/muted-foreground', 1))
    oc.appendChild(makeText(oItems[oi][1], 20, 'Semi Bold', 'color/foreground', 1))
    outStats.appendChild(oc)
  }
  out.appendChild(outStats)
  body.appendChild(out)

  canvas.appendChild(body)
  canvas.appendChild(buildFooter(SCREEN_W))
  canvas.appendChild(overlayCopilotButton(SCREEN_W))
  return s.outer
}

// ============================================================================
// Screen: Compare — PR-3.12 (3-column table)
// ============================================================================

function buildCompareScreen() {
  var s = screenFrame('6 · Property comparison (/tools/compare)')
  var canvas = s.canvas
  canvas.appendChild(buildHeader(SCREEN_W))

  var body = sectionPad('Body', { padY: 48, gap: 24 })

  var head = frame('H', { direction: 'VERTICAL', gap: 4, align: 'MIN', cross: 'MIN' })
  head.fills = []; stretch(head)
  head.appendChild(makeText('Property comparison', 28, 'Semi Bold', 'color/foreground', 1))
  head.appendChild(makeText('Comparing 3 shortlisted properties.', 14, 'Regular', 'color/muted-foreground', 1))
  body.appendChild(head)

  // Table card
  var tbl = card('Table', { padX: 24, padY: 24, gap: 0 })
  stretch(tbl)

  var rows = [
    ['', '1 Example Lane, Surry Hills', '3 Example Lane, Surry Hills', '4 Example Lane, Marrickville'],
    ['Price', '$1,650,000|best', '$2,250,000', '$1,485,000|best2'],
    ['Type', 'Terrace', 'Terrace', 'House'],
    ['Beds', '3', '4|max', '3'],
    ['Baths', '2', '3|max', '2'],
    ['Parking', '0', '1', '2|max'],
    ['Land (m²)', '112 m²', '165 m²', '418 m²|max'],
    ['Suburb', 'Surry Hills', 'Surry Hills', 'Marrickville'],
    ['courtyard', '✓', '—', '—'],
    ['renovated kitchen', '✓', '—', '—'],
    ['polished floorboards', '✓', '—', '—'],
    ['north-facing', '✓', '—', '—'],
    ['close to transport', '✓', '—', '✓'],
    ['rooftop terrace', '—', '✓', '—'],
    ['city views', '—', '✓', '—'],
    ['garage', '—', '✓', '—']
  ]

  // Header row (images + addresses)
  var headerRow = frame('HR', { direction: 'HORIZONTAL', align: 'MIN', cross: 'MIN' })
  stretch(headerRow); headerRow.fills = []
  var labelCol = frame('LC', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'MIN', cross: 'MIN' })
  labelCol.resize(160, 172); labelCol.fills = []
  headerRow.appendChild(labelCol)
  var listings = rows[0].slice(1)
  var addresses = ['1 Example Lane, Surry Hills', '3 Example Lane, Surry Hills', '4 Example Lane, Marrickville']
  for (var hi = 0; hi < 3; hi++) {
    var col = frame('HC', {
      direction: 'VERTICAL', primary: 'AUTO', counter: 'FIXED',
      paddingX: 12, paddingY: 8, gap: 8, align: 'MIN', cross: 'MIN'
    })
    grow(col); col.fills = []
    col.appendChild(placeholder('Img', 240, 120, 'Property photo', 'color/muted', 1))
    col.appendChild(makeText(addresses[hi], 14, 'Semi Bold', 'color/foreground', 1))
    headerRow.appendChild(col)
  }
  tbl.appendChild(headerRow)

  // Data rows
  for (var ri = 1; ri < rows.length; ri++) {
    var rowF = frame('Row', { direction: 'HORIZONTAL', align: 'MIN', cross: 'CENTER' })
    stretch(rowF); rowF.fills = []
    rowF.strokes = [solid('color/border', 1)]; rowF.strokeWeight = 1; rowF.strokeAlign = 'INSIDE'
    rowF.strokeLeftWeight = 0; rowF.strokeRightWeight = 0; rowF.strokeBottomWeight = 0
    var labelCell = frame('LC', { direction: 'HORIZONTAL', paddingX: 0, paddingY: 10, align: 'MIN', cross: 'CENTER' })
    labelCell.resize(160, labelCell.height); labelCell.fills = []; labelCell.counterAxisSizingMode = 'AUTO'
    var labelTxt = makeText(rows[ri][0], 12, 'Medium', 'color/muted-foreground', 1)
    labelCell.appendChild(labelTxt)
    rowF.appendChild(labelCell)
    for (var ci = 1; ci <= 3; ci++) {
      var cellVal = rows[ri][ci]
      var cell = frame('C', { direction: 'HORIZONTAL', paddingX: 12, paddingY: 10, gap: 8, align: 'MIN', cross: 'CENTER' })
      grow(cell); cell.fills = []
      var isBest = cellVal.indexOf('|best') === cellVal.length - 5
      var isBest2 = cellVal.indexOf('|best2') === cellVal.length - 6
      var isMax = cellVal.indexOf('|max') === cellVal.length - 4
      var display = cellVal.replace(/\|(best2|best|max)$/, '')
      var color = 'color/foreground'
      var weight = 'Regular'
      if (display === '✓') { color = 'color/accent'; weight = 'Bold' }
      else if (display === '—') { color = 'color/muted-foreground' }
      if (isBest || isMax) { color = 'color/primary'; weight = 'Semi Bold' }
      cell.appendChild(makeText(display, 14, weight, color, 1))
      if (isBest) cell.appendChild(badge('Best value', 'secondary'))
      rowF.appendChild(cell)
    }
    tbl.appendChild(rowF)
  }

  body.appendChild(tbl)
  canvas.appendChild(body)
  canvas.appendChild(buildFooter(SCREEN_W))
  canvas.appendChild(overlayCopilotButton(SCREEN_W))
  return s.outer
}

// ============================================================================
// Screen: Inspection calendar — PR-3.13
// ============================================================================

function buildInspectionScreen() {
  var s = screenFrame('7 · Inspection calendar (/tools/inspection-calendar)')
  var canvas = s.canvas
  canvas.appendChild(buildHeader(SCREEN_W))

  var body = sectionPad('Body', { padY: 48, gap: 24 })

  // Header
  var headRow = frame('H', { direction: 'HORIZONTAL', gap: 14, align: 'MIN', cross: 'CENTER' })
  headRow.fills = []; stretch(headRow)
  var calIcon = frame('I', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
  calIcon.resize(40, 40); calIcon.fills = [solid('color/primary', 0.1)]; calIcon.cornerRadius = 8
  calIcon.appendChild(iconSlot(16, 'color/primary', 1))
  headRow.appendChild(calIcon)
  var ht = frame('T', { direction: 'VERTICAL', gap: 2, align: 'MIN', cross: 'MIN' })
  ht.fills = []; grow(ht)
  ht.appendChild(makeText('Inspection schedule', 22, 'Semi Bold', 'color/foreground', 1))
  ht.appendChild(makeText('Upcoming open homes — tap to book a reminder.', 14, 'Regular', 'color/muted-foreground', 1))
  headRow.appendChild(ht)
  body.appendChild(headRow)

  // Confirmation strip
  var conf = frame('Conf', {
    direction: 'HORIZONTAL', paddingX: 16, paddingY: 12, gap: 8, align: 'MIN', cross: 'CENTER'
  })
  stretch(conf); conf.cornerRadius = 8
  conf.fills = [solid('color/primary', 0.05)]
  conf.strokes = [solid('color/primary', 0.2)]; conf.strokeWeight = 1; conf.strokeAlign = 'INSIDE'
  conf.appendChild(iconSlot(14, 'color/primary', 1))
  conf.appendChild(makeText('2 inspections added to your calendar.', 13, 'Medium', 'color/primary', 1))
  body.appendChild(conf)

  // Groups by date
  var slots = [
    { date: 'SAT 19 APR', items: [
      { addr: '1 Example Lane', suburb: 'Surry Hills', time: '10:00 \u2013 10:30 am', agent: 'Sample Contact 9', booked: true },
      { addr: '3 Example Lane', suburb: 'Surry Hills', time: '11:00 \u2013 11:30 am', agent: 'Sample Contact 4', booked: false }
    ]},
    { date: 'SUN 20 APR', items: [
      { addr: '4 Example Lane', suburb: 'Marrickville', time: '1:00 \u2013 1:30 pm', agent: 'Sample Contact 5', booked: false }
    ]},
    { date: 'SAT 26 APR', items: [
      { addr: '10 Sample Street', suburb: 'Bondi', time: '9:30 \u2013 10:00 am', agent: 'Sample Contact 6', booked: true },
      { addr: '10 Sample Street', suburb: 'Parramatta', time: '12:00 \u2013 12:30 pm', agent: 'Sample Contact 7', booked: false }
    ]}
  ]
  for (var di = 0; di < slots.length; di++) {
    var grp = frame('G', { direction: 'VERTICAL', gap: 10, align: 'MIN', cross: 'MIN' })
    grp.fills = []; stretch(grp)
    grp.appendChild(makeText(slots[di].date, 12, 'Bold', 'color/muted-foreground', 1))
    for (var ii = 0; ii < slots[di].items.length; ii++) {
      var it = slots[di].items[ii]
      var row = frame('Slot', {
        direction: 'HORIZONTAL', paddingX: 16, paddingY: 14, gap: 12, align: 'SPACE_BETWEEN', cross: 'CENTER'
      })
      stretch(row); row.cornerRadius = 10
      if (it.booked) {
        row.fills = [solid('color/primary', 0.05)]
        row.strokes = [solid('color/primary', 0.4)]; row.strokeWeight = 1; row.strokeAlign = 'INSIDE'
      } else {
        row.fills = [solid('color/card', 1)]
        row.strokes = [solid('color/border', 1)]; row.strokeWeight = 1; row.strokeAlign = 'INSIDE'
      }
      var info = frame('I', { direction: 'VERTICAL', gap: 2, align: 'MIN', cross: 'MIN' })
      info.fills = []; grow(info)
      info.appendChild(makeText(it.addr, 15, 'Medium', 'color/foreground', 1))
      var meta = frame('M', { direction: 'HORIZONTAL', gap: 16, align: 'MIN', cross: 'CENTER' })
      meta.fills = []
      var mRow1 = frame('M1', { direction: 'HORIZONTAL', gap: 4, align: 'CENTER', cross: 'CENTER' })
      mRow1.fills = []
      mRow1.appendChild(iconSlot(10, 'color/muted-foreground', 0.8))
      mRow1.appendChild(makeText(it.suburb, 12, 'Regular', 'color/muted-foreground', 1))
      var mRow2 = frame('M2', { direction: 'HORIZONTAL', gap: 4, align: 'CENTER', cross: 'CENTER' })
      mRow2.fills = []
      mRow2.appendChild(iconSlot(10, 'color/muted-foreground', 0.8))
      mRow2.appendChild(makeText(it.time, 12, 'Regular', 'color/muted-foreground', 1))
      meta.appendChild(mRow1); meta.appendChild(mRow2)
      info.appendChild(meta)
      info.appendChild(makeText('Agent: ' + it.agent, 12, 'Regular', 'color/muted-foreground', 1))
      row.appendChild(info)
      var right = frame('R', { direction: 'HORIZONTAL', gap: 8, align: 'CENTER', cross: 'CENTER' })
      right.fills = []
      if (it.booked) {
        right.appendChild(badge('Booked', 'secondary'))
        right.appendChild(button('Remove', 'outline', 'sm'))
      } else {
        right.appendChild(button('Add', 'default', 'sm'))
      }
      row.appendChild(right)
      grp.appendChild(row)
    }
    body.appendChild(grp)
  }

  canvas.appendChild(body)
  canvas.appendChild(buildFooter(SCREEN_W))
  canvas.appendChild(overlayCopilotButton(SCREEN_W))
  return s.outer
}

// ============================================================================
// Screen: Conveyancer — PR-3.14
// ============================================================================

function buildConveyancerScreen() {
  var s = screenFrame('8 · Conveyancer connect (/tools/conveyancer)')
  var canvas = s.canvas
  canvas.appendChild(buildHeader(SCREEN_W))

  var body = sectionPad('Body', { padY: 48, gap: 20 })

  var head = frame('H', { direction: 'VERTICAL', gap: 4, align: 'MIN', cross: 'MIN' })
  head.fills = []; stretch(head)
  head.appendChild(makeText('Find a conveyancer', 28, 'Semi Bold', 'color/foreground', 1))
  head.appendChild(makeText('Having a conveyancer lined up before you make an offer saves time and reduces risk.', 14, 'Regular', 'color/muted-foreground', 1))
  body.appendChild(head)

  var convs = [
    { name: 'Sample Contact 1', firm: 'Example Partners', spec: 'First home buyers · Inner Sydney', rating: '4.9', reviews: '124', phone: '(00) 0000 0000', email: 'demo@example.invalid', badge: 'Top rated', requested: false },
    { name: 'Sample Contact 2', firm: 'Sample Conveyancing', spec: 'Investment properties · Greater Sydney', rating: '4.8', reviews: '87', phone: '(00) 0000 0000', email: 'demo@example.invalid', badge: 'Fast turnaround', requested: true },
    { name: 'Sample Contact 3', firm: 'Demo Legal', spec: 'Off-the-plan · Strata · Sydney-wide', rating: '4.7', reviews: '61', phone: '(00) 0000 0000', email: 'demo@example.invalid', badge: null, requested: false }
  ]
  for (var ci = 0; ci < convs.length; ci++) {
    var cv = convs[ci]
    var row = frame('Row', {
      direction: 'HORIZONTAL', paddingX: 20, paddingY: 20, gap: 16, align: 'SPACE_BETWEEN', cross: 'MIN'
    })
    stretch(row); row.cornerRadius = 12
    row.fills = [solid('color/card', 1)]
    row.strokes = [solid('color/border', 1)]; row.strokeWeight = 1; row.strokeAlign = 'INSIDE'

    var info = frame('I', { direction: 'VERTICAL', gap: 6, align: 'MIN', cross: 'MIN' })
    info.fills = []; grow(info)
    var nameRow = frame('N', { direction: 'HORIZONTAL', gap: 8, align: 'MIN', cross: 'CENTER' })
    nameRow.fills = []
    nameRow.appendChild(makeText(cv.name, 16, 'Semi Bold', 'color/foreground', 1))
    if (cv.badge) nameRow.appendChild(badge(cv.badge, 'secondary'))
    info.appendChild(nameRow)
    info.appendChild(makeText(cv.firm, 14, 'Regular', 'color/muted-foreground', 1))
    info.appendChild(makeText(cv.spec, 12, 'Regular', 'color/muted-foreground', 1))
    var rr = frame('R', { direction: 'HORIZONTAL', gap: 6, align: 'MIN', cross: 'CENTER' })
    rr.fills = []
    rr.appendChild(iconSlot(12, 'color/chart-3', 1))
    var rText = frame('RT', { direction: 'HORIZONTAL', gap: 4, align: 'MIN', cross: 'BASELINE' })
    rText.fills = []
    rText.appendChild(makeText(cv.rating, 13, 'Medium', 'color/foreground', 1))
    rText.appendChild(makeText('(' + cv.reviews + ' reviews)', 12, 'Regular', 'color/muted-foreground', 1))
    rr.appendChild(rText)
    info.appendChild(rr)
    var contact = frame('C', { direction: 'HORIZONTAL', gap: 20, align: 'MIN', cross: 'CENTER' })
    contact.fills = []; contact.paddingTop = 4
    var pRow = frame('P', { direction: 'HORIZONTAL', gap: 6, align: 'CENTER', cross: 'CENTER' })
    pRow.fills = []; pRow.appendChild(iconSlot(12, 'color/muted-foreground', 0.8))
    pRow.appendChild(makeText(cv.phone, 12, 'Regular', 'color/muted-foreground', 1))
    var eRow = frame('E', { direction: 'HORIZONTAL', gap: 6, align: 'CENTER', cross: 'CENTER' })
    eRow.fills = []; eRow.appendChild(iconSlot(12, 'color/muted-foreground', 0.8))
    eRow.appendChild(makeText(cv.email, 12, 'Regular', 'color/muted-foreground', 1))
    contact.appendChild(pRow); contact.appendChild(eRow)
    info.appendChild(contact)
    row.appendChild(info)

    row.appendChild(cv.requested
      ? button('Requested ✓', 'outline', 'default')
      : button('Request callback', 'default', 'default'))
    body.appendChild(row)
  }

  body.appendChild(makeText('Demo only — these are fictional profiles, not real legal advice.', 12, 'Regular', 'color/muted-foreground', 0.8))

  canvas.appendChild(body)
  canvas.appendChild(buildFooter(SCREEN_W))
  canvas.appendChild(overlayCopilotButton(SCREEN_W))
  return s.outer
}

// ============================================================================
// Co-pilot states (4 panels)
// ============================================================================

function buildCopilotStates() {
  var wrap = frame('Co-pilot states', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'AUTO',
    gap: 40, align: 'MIN', cross: 'MIN'
  })
  wrap.fills = []

  wrap.appendChild(copilotState('Collapsed', function () {
    return copilotFloat(false, null)
  }))
  wrap.appendChild(copilotState('Collapsed + hint', function () {
    return copilotFloat(true, 'I noticed you\u2019re browsing Marrickville — want the suburb report?')
  }))
  wrap.appendChild(copilotState('Expanded (idle)', function () {
    return copilotPanel({ greeting: true, voice: null, error: false })
  }))
  wrap.appendChild(copilotState('Voice listening', function () {
    return copilotPanel({ greeting: false, voice: 'listening', error: false })
  }))

  return wrap
}

function copilotState(title, builder) {
  var outer = frame(title, { direction: 'VERTICAL', gap: 12, align: 'MIN', cross: 'MIN' })
  outer.fills = []
  outer.appendChild(makeText(title, 16, 'Medium', 'color/foreground', 0.7))
  var staging = frame('Stage', {
    direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER',
    paddingX: 32, paddingY: 32
  })
  staging.resize(460, 720)
  staging.fills = [solid('color/muted', 0.3)]
  staging.strokes = [solid('color/border', 1)]; staging.strokeWeight = 1; staging.strokeAlign = 'INSIDE'
  staging.cornerRadius = 14
  staging.appendChild(builder())
  outer.appendChild(staging)
  return outer
}

function copilotFloat(withHint, hintText) {
  var wrap = frame('Float', { direction: 'VERTICAL', gap: 10, align: 'MAX', cross: 'MAX' })
  wrap.fills = []
  if (withHint) {
    var hint = frame('Hint', {
      direction: 'VERTICAL', paddingX: 14, paddingY: 12, gap: 4, align: 'MIN', cross: 'MIN'
    })
    hint.resize(280, hint.height); hint.counterAxisSizingMode = 'FIXED'
    hint.cornerRadius = 16
    hint.fills = [solid('color/background', 1)]
    hint.strokes = [solid('color/border', 1)]; hint.strokeWeight = 1; hint.strokeAlign = 'INSIDE'
    hint.effects = [{
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 0.15 },
      offset: { x: 0, y: 10 }, radius: 30, spread: 0,
      visible: true, blendMode: 'NORMAL'
    }]
    var hHead = frame('H', { direction: 'HORIZONTAL', gap: 6, align: 'CENTER', cross: 'CENTER' })
    hHead.fills = []
    hHead.appendChild(iconSlot(12, 'color/primary', 1))
    hHead.appendChild(makeText('Co-pilot', 12, 'Medium', 'color/primary', 1))
    hint.appendChild(hHead)
    var ht = makeText(hintText, 13, 'Regular', 'color/foreground', 1)
    wrapText(ht, 252); hint.appendChild(ht)
    wrap.appendChild(hint)
  }
  // Non-auto-layout canvas so children position absolutely (circle + icon + optional badge)
  var btnWrap = canvasFrame('B', 56, 56, null, 0)
  btnWrap.clipsContent = false
  var btn = figma.createEllipse()
  btn.resize(48, 48)
  btn.fills = [solid('color/primary', 1)]
  btn.x = 4; btn.y = 4
  btn.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: 0.2 },
    offset: { x: 0, y: 6 }, radius: 16, spread: 0,
    visible: true, blendMode: 'NORMAL'
  }]
  btnWrap.appendChild(btn)
  var icn = iconSlot(18, 'color/primary-foreground', 1)
  icn.x = 19; icn.y = 19
  btnWrap.appendChild(icn)
  if (withHint) {
    var badgeDot = figma.createEllipse()
    badgeDot.resize(18, 18)
    badgeDot.fills = [solid('color/destructive', 1)]
    badgeDot.strokes = [solid('color/background', 1)]; badgeDot.strokeWeight = 1.5
    badgeDot.x = 36; badgeDot.y = 0
    btnWrap.appendChild(badgeDot)
    var badgeNum = makeText('1', 10, 'Bold', 'color/primary-foreground', 1)
    badgeNum.x = 41.5; badgeNum.y = 2.5
    btnWrap.appendChild(badgeNum)
  }
  wrap.appendChild(btnWrap)
  return wrap
}

function copilotPanel(opts) {
  var panel = frame('Panel', {
    direction: 'VERTICAL', primary: 'FIXED', counter: 'FIXED',
    gap: 0, align: 'MIN', cross: 'MIN'
  })
  panel.resize(380, 600)
  panel.fills = [solid('color/background', 1)]
  panel.strokes = [solid('color/border', 1)]; panel.strokeWeight = 1; panel.strokeAlign = 'INSIDE'
  panel.cornerRadius = 16
  panel.clipsContent = true
  panel.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: 0.18 },
    offset: { x: 0, y: 12 }, radius: 36, spread: 0,
    visible: true, blendMode: 'NORMAL'
  }]

  // Header (matches real: Stage: {stage})
  var head = frame('Head', {
    direction: 'HORIZONTAL', paddingX: 16, paddingY: 12, gap: 10, align: 'SPACE_BETWEEN', cross: 'CENTER'
  })
  stretch(head)
  head.fills = [solid('color/muted', 0.3)]
  head.strokes = [solid('color/border', 1)]; head.strokeWeight = 1; head.strokeAlign = 'INSIDE'
  head.strokeTopWeight = 0; head.strokeLeftWeight = 0; head.strokeRightWeight = 0; head.strokeBottomWeight = 1
  var hl = frame('HL', { direction: 'HORIZONTAL', gap: 10, align: 'CENTER', cross: 'CENTER' })
  hl.fills = []
  var hIcon = frame('I', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
  hIcon.resize(28, 28); hIcon.cornerRadius = 999; hIcon.fills = [solid('color/primary', 0.1)]
  hIcon.appendChild(iconSlot(14, 'color/primary', 1))
  hl.appendChild(hIcon)
  var hText = frame('HT', { direction: 'VERTICAL', gap: 0, align: 'MIN', cross: 'MIN' })
  hText.fills = []
  hText.appendChild(makeText('Co-pilot', 14, 'Semi Bold', 'color/foreground', 1))
  hText.appendChild(makeText('Stage: browsing', 11, 'Regular', 'color/muted-foreground', 1))
  hl.appendChild(hText)
  head.appendChild(hl)
  var hr = frame('HR', { direction: 'HORIZONTAL', gap: 2, align: 'CENTER', cross: 'CENTER' })
  hr.fills = []
  var vol = frame('V', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
  vol.resize(28, 28); vol.fills = []; vol.appendChild(iconSlot(14, 'color/muted-foreground', 0.8))
  var clo = frame('C', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
  clo.resize(28, 28); clo.fills = []; clo.appendChild(iconSlot(14, 'color/muted-foreground', 0.8))
  hr.appendChild(vol); hr.appendChild(clo)
  head.appendChild(hr)
  panel.appendChild(head)

  // Messages
  var msgs = frame('Msgs', {
    direction: 'VERTICAL', paddingX: 14, paddingY: 14, gap: 10, align: 'MIN', cross: 'MIN'
  })
  grow(msgs); msgs.counterAxisSizingMode = 'FIXED'; msgs.fills = []

  if (opts.error) {
    msgs.appendChild(chatBubble('assistant', 'Sorry — I had trouble reaching the co-pilot. Make sure Ollama is running locally.', null, true))
  } else if (opts.greeting) {
    msgs.appendChild(chatBubble('assistant', 'Hi — I\u2019m your Whitetail co-pilot. Ask me about suburbs, properties, or your buying journey.', [
      { kind: 'navigate', label: 'Suburb report: Marrickville' },
      { kind: 'tool', label: 'Loan calculator' }
    ], false))
  } else {
    msgs.appendChild(chatBubble('assistant', 'Hi — I\u2019m your Whitetail co-pilot.', null, false))
    msgs.appendChild(chatBubble('user', 'Tell me about school catchments in Surry Hills.', null, false))
    msgs.appendChild(chatBubble('assistant', 'Surry Hills sits within Bourke Street PS (rating 8) and Crown Street PS (rating 7). Secondary is Sydney Boys High.', [
      { kind: 'navigate', label: 'Open Schools tab' }
    ], false))
  }
  panel.appendChild(msgs)

  // Voice status bar (listening)
  if (opts.voice === 'listening') {
    var voiceBar = frame('Voice', {
      direction: 'HORIZONTAL', paddingX: 16, paddingY: 8, gap: 10, align: 'MIN', cross: 'CENTER'
    })
    stretch(voiceBar)
    voiceBar.fills = [solid('color/primary', 0.05)]
    voiceBar.strokes = [solid('color/border', 1)]; voiceBar.strokeWeight = 1; voiceBar.strokeAlign = 'INSIDE'
    voiceBar.strokeLeftWeight = 0; voiceBar.strokeRightWeight = 0; voiceBar.strokeBottomWeight = 0
    // Waveform — 12 bars varying height
    var wf = frame('WF', { direction: 'HORIZONTAL', gap: 3, align: 'MIN', cross: 'CENTER' })
    wf.fills = []
    var heights = [6, 10, 14, 9, 16, 12, 8, 14, 11, 7, 13, 9]
    for (var wi = 0; wi < heights.length; wi++) {
      var b = rect(3, heights[wi], 'color/primary', 1); b.cornerRadius = 1.5
      wf.appendChild(b)
    }
    voiceBar.appendChild(wf)
    voiceBar.appendChild(makeText('Listening\u2026', 12, 'Medium', 'color/primary', 1))
    panel.appendChild(voiceBar)
  }

  // Input footer
  var foot = frame('Foot', {
    direction: 'HORIZONTAL', paddingX: 12, paddingY: 12, gap: 6, align: 'MIN', cross: 'CENTER'
  })
  stretch(foot)
  foot.fills = [solid('color/background', 1)]
  foot.strokes = [solid('color/border', 1)]; foot.strokeWeight = 1; foot.strokeAlign = 'INSIDE'
  foot.strokeLeftWeight = 0; foot.strokeRightWeight = 0; foot.strokeBottomWeight = 0
  var inputBar = frame('IB', {
    direction: 'HORIZONTAL', paddingX: 12, paddingY: 0, gap: 6, align: 'MIN', cross: 'CENTER'
  })
  inputBar.resize(1, 38); grow(inputBar)
  inputBar.cornerRadius = 999
  inputBar.fills = [solid('color/background', 1)]
  inputBar.strokes = [solid('color/border', 1)]; inputBar.strokeWeight = 1; inputBar.strokeAlign = 'INSIDE'
  var placeholderText = opts.voice === 'listening' ? 'Listening\u2026' : 'Ask about suburbs, stamp duty, anything\u2026'
  var ibTxt = makeText(placeholderText, 13, 'Regular', 'color/muted-foreground', 1)
  grow(ibTxt); inputBar.appendChild(ibTxt)
  // Mic button
  var micWrap = frame('MW', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
  micWrap.resize(28, 28); micWrap.cornerRadius = 999
  if (opts.voice === 'listening') {
    micWrap.fills = [solid('color/destructive', 1)]
    micWrap.appendChild(iconSlot(12, 'color/primary-foreground', 1))
  } else {
    micWrap.fills = []
    micWrap.appendChild(iconSlot(12, 'color/foreground', 0.8))
  }
  inputBar.appendChild(micWrap)
  // Send button
  var sendWrap = frame('SW', { direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED', align: 'CENTER', cross: 'CENTER' })
  sendWrap.resize(28, 28); sendWrap.cornerRadius = 999
  sendWrap.fills = [solid('color/primary', 1)]
  sendWrap.appendChild(iconSlot(10, 'color/primary-foreground', 1))
  inputBar.appendChild(sendWrap)
  foot.appendChild(inputBar)
  panel.appendChild(foot)

  return panel
}

function chatBubble(role, text, shortcuts, isError) {
  var wrap = frame('Bubble', {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'AUTO',
    gap: 8, align: 'MIN', cross: 'MIN'
  })
  wrap.fills = []
  if (role === 'user') wrap.layoutAlign = 'MAX'
  else wrap.layoutAlign = 'MIN'
  var bub = frame('B', { direction: 'VERTICAL', paddingX: 14, paddingY: 10, gap: 0, align: 'MIN', cross: 'MIN' })
  bub.cornerRadius = 14
  if (role === 'user') { bub.fills = [solid('color/primary', 1)] }
  else if (isError) { bub.fills = [solid('color/destructive', 0.08)]; bub.strokes = [solid('color/destructive', 0.3)]; bub.strokeWeight = 1; bub.strokeAlign = 'INSIDE' }
  else { bub.fills = [solid('color/muted', 0.5)] }
  var t = makeText(text, 13, 'Regular', role === 'user' ? 'color/primary-foreground' : (isError ? 'color/destructive' : 'color/foreground'), 1)
  wrapText(t, 280)
  bub.appendChild(t)
  wrap.appendChild(bub)
  if (shortcuts && shortcuts.length > 0) {
    var sc = frame('SC', { direction: 'HORIZONTAL', gap: 6, align: 'MIN', cross: 'CENTER' })
    sc.fills = []
    for (var si = 0; si < shortcuts.length; si++) {
      var chip = frame('Chip', {
        direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
        paddingX: 10, paddingY: 0, gap: 6, align: 'CENTER', cross: 'CENTER'
      })
      chip.resize(chip.width, 26); chip.cornerRadius = 999
      chip.fills = [solid('color/background', 1)]
      chip.strokes = [solid('color/primary', 0.4)]; chip.strokeWeight = 1; chip.strokeAlign = 'INSIDE'
      chip.appendChild(iconSlot(10, 'color/primary', 1))
      chip.appendChild(makeText(shortcuts[si].label, 12, 'Medium', 'color/primary', 1))
      sc.appendChild(chip)
    }
    wrap.appendChild(sc)
  }
  return wrap
}

// Co-pilot floating button dock — the real app has this floating bottom-right on every route.
// Rendered inline as a strip at the bottom of each screen mockup so the designer sees placement.
function overlayCopilotButton(canvasWidth) {
  var stripe = frame('CoPilotDock', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 32, paddingY: 24, gap: 10, align: 'SPACE_BETWEEN', cross: 'CENTER'
  })
  stretch(stripe); stripe.counterAxisSizingMode = 'FIXED'; stripe.resize(canvasWidth, 90)
  stripe.fills = []
  stripe.appendChild(makeText('Co-pilot (collapsed) — floating button appears here on every route', 11, 'Regular', 'color/muted-foreground', 0.7))

  var fb = frame('FloatingCopilot', {
    direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED',
    align: 'CENTER', cross: 'CENTER'
  })
  fb.resize(48, 48); fb.fills = [solid('color/primary', 1)]; fb.cornerRadius = 999
  fb.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: 0.25 },
    offset: { x: 0, y: 8 }, radius: 20, spread: 0,
    visible: true, blendMode: 'NORMAL'
  }]
  fb.appendChild(iconSlot(18, 'color/primary-foreground', 1))
  stripe.appendChild(fb)
  return stripe
}

// ============================================================================
// Primitives (reference strip — unchanged behaviour)
// ============================================================================

function buildPrimitivesRoot() {
  var f = frame(PRIMITIVES_FRAME_NAME, {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'AUTO',
    paddingX: 64, paddingY: 64, gap: 48, align: 'MIN', cross: 'MIN'
  })
  f.fills = [solid('color/background', 1)]
  f.appendChild(makeText('Whitetail · Primitives (reference)', 30, 'Semi Bold', 'color/foreground', 1))
  return f
}

function wrapPrimitive(label, node) {
  var container = frame(label, {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'AUTO',
    gap: 16, align: 'MIN', cross: 'MIN'
  })
  container.fills = []
  container.appendChild(makeText(label, 18, 'Medium', 'color/foreground', 1))
  container.appendChild(node)
  return container
}

function combineOrStack(name, comps) {
  try {
    var set = figma.combineAsVariants(comps, figma.currentPage)
    set.name = name
    set.layoutMode = 'HORIZONTAL'
    set.primaryAxisSizingMode = 'AUTO'
    set.counterAxisSizingMode = 'AUTO'
    set.itemSpacing = 24
    set.paddingLeft = 24; set.paddingRight = 24; set.paddingTop = 24; set.paddingBottom = 24
    set.fills = [solid('color/muted', 0.4)]
    set.strokes = [solid('color/border', 1)]; set.strokeWeight = 1
    set.cornerRadius = 8
    return set
  } catch (e) {
    var group = frame(name, {
      direction: 'HORIZONTAL', gap: 24, paddingX: 24, paddingY: 24, align: 'MIN', cross: 'CENTER'
    })
    group.fills = [solid('color/muted', 0.4)]
    group.strokes = [solid('color/border', 1)]; group.strokeWeight = 1
    group.cornerRadius = 8
    for (var i = 0; i < comps.length; i++) group.appendChild(comps[i])
    return group
  }
}

function buildButtonVariant(variant, size) {
  var comp = component('Variant=' + variant + ', Size=' + size, {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    gap: size === 'sm' ? 4 : 6, paddingX: 10, paddingY: 0, align: 'CENTER', cross: 'CENTER'
  })
  var height = size === 'sm' ? 28 : (size === 'lg' ? 36 : 32)
  comp.resize(comp.width, height); comp.cornerRadius = 8
  var styles = buttonVariantStyle(variant)
  if (styles.bgAlpha > 0) comp.fills = [solid(styles.bg, styles.bgAlpha)]; else comp.fills = []
  if (styles.border) { comp.strokes = [solid(styles.border, 1)]; comp.strokeWeight = 1; comp.strokeAlign = 'INSIDE' }
  else comp.strokes = []
  var textSize = size === 'sm' ? 13 : 14
  comp.appendChild(makeText('Button', textSize, 'Medium', styles.fg, 1))
  return comp
}

function buttonVariantStyle(variant) {
  switch (variant) {
    case 'default':     return { bg: 'color/primary',     bgAlpha: 1,   fg: 'color/primary-foreground',     border: null }
    case 'outline':     return { bg: 'color/background',  bgAlpha: 1,   fg: 'color/foreground',              border: 'color/border' }
    case 'secondary':   return { bg: 'color/secondary',   bgAlpha: 1,   fg: 'color/secondary-foreground',    border: null }
    case 'ghost':       return { bg: 'color/background',  bgAlpha: 0,   fg: 'color/foreground',              border: null }
    case 'destructive': return { bg: 'color/destructive', bgAlpha: 0.1, fg: 'color/destructive',             border: null }
    default: throw new Error('Unknown variant: ' + variant)
  }
}

async function buildButton() {
  var variants = ['default', 'outline', 'secondary', 'ghost', 'destructive']
  var sizes = ['sm', 'default', 'lg']
  var comps = []
  for (var i = 0; i < variants.length; i++)
    for (var j = 0; j < sizes.length; j++)
      comps.push(buildButtonVariant(variants[i], sizes[j]))
  return combineOrStack('Button', comps)
}

async function buildInput() {
  var comp = component('State=default', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 10, paddingY: 4, align: 'CENTER', cross: 'CENTER'
  })
  comp.resize(280, 32); comp.cornerRadius = 8
  comp.fills = [solid('color/background', 1)]
  comp.strokes = [solid('color/input', 1)]; comp.strokeWeight = 1; comp.strokeAlign = 'INSIDE'
  var ph = makeText('Placeholder', 14, 'Regular', 'color/muted-foreground', 1)
  ph.layoutAlign = 'STRETCH'; ph.layoutGrow = 1
  comp.appendChild(ph)
  return combineOrStack('Input', [comp])
}

function buildCardVariant(size) {
  var pad = size === 'sm' ? 12 : 16
  var comp = component('Size=' + size, {
    direction: 'VERTICAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 0, paddingY: pad, gap: size === 'sm' ? 12 : 16, align: 'MIN', cross: 'MIN'
  })
  comp.resize(320, comp.height); comp.cornerRadius = 11.2
  comp.fills = [solid('color/card', 1)]
  comp.strokes = [solid('color/foreground', 0.1)]; comp.strokeWeight = 1; comp.strokeAlign = 'INSIDE'
  var header = frame('Header', {
    direction: 'VERTICAL', paddingX: pad, paddingY: 0, gap: 4, align: 'MIN', cross: 'MIN'
  })
  header.layoutAlign = 'STRETCH'; header.fills = []
  var titleSize = size === 'sm' ? 14 : 16
  header.appendChild(makeText('Card title', titleSize, 'Medium', 'color/card-foreground', 1))
  header.appendChild(makeText('Short supporting description goes here.', 14, 'Regular', 'color/muted-foreground', 1))
  comp.appendChild(header)
  var content = frame('Content', {
    direction: 'VERTICAL', paddingX: pad, paddingY: 0, gap: 8, align: 'MIN', cross: 'MIN'
  })
  content.layoutAlign = 'STRETCH'; content.fills = []
  content.appendChild(makeText('Body text. 14/20 regular, card-foreground.', 14, 'Regular', 'color/card-foreground', 1))
  comp.appendChild(content)
  return comp
}

async function buildCard() {
  return combineOrStack('Card', [buildCardVariant('default'), buildCardVariant('sm')])
}

function buildBadgeVariant(variant) {
  var comp = component('Variant=' + variant, {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 8, paddingY: 0, gap: 4, align: 'CENTER', cross: 'CENTER'
  })
  comp.resize(comp.width, 20); comp.cornerRadius = 20.8
  var styles = badgeVariantStyle(variant)
  if (styles.bgAlpha > 0) comp.fills = [solid(styles.bg, styles.bgAlpha)]; else comp.fills = []
  if (styles.border) { comp.strokes = [solid(styles.border, 1)]; comp.strokeWeight = 1; comp.strokeAlign = 'INSIDE' }
  else comp.strokes = []
  comp.appendChild(makeText('Badge', 12, 'Medium', styles.fg, 1))
  return comp
}

function badgeVariantStyle(variant) {
  switch (variant) {
    case 'default':     return { bg: 'color/primary',     bgAlpha: 1,   fg: 'color/primary-foreground',   border: null }
    case 'secondary':   return { bg: 'color/secondary',   bgAlpha: 1,   fg: 'color/secondary-foreground', border: null }
    case 'destructive': return { bg: 'color/destructive', bgAlpha: 0.1, fg: 'color/destructive',           border: null }
    case 'outline':     return { bg: 'color/background',  bgAlpha: 0,   fg: 'color/foreground',            border: 'color/border' }
    case 'ghost':       return { bg: 'color/background',  bgAlpha: 0,   fg: 'color/muted-foreground',      border: null }
    default: throw new Error('Unknown variant: ' + variant)
  }
}

async function buildBadge() {
  var variants = ['default', 'secondary', 'destructive', 'outline', 'ghost']
  return combineOrStack('Badge', variants.map(buildBadgeVariant))
}

function buildSelectVariant(size) {
  var height = size === 'sm' ? 28 : 32
  var comp = component('Size=' + size, {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'FIXED',
    paddingX: 10, paddingY: 0, gap: 6, align: 'MIN', cross: 'CENTER'
  })
  comp.paddingRight = 8; comp.resize(220, height)
  comp.cornerRadius = size === 'sm' ? 6.4 : 8
  comp.fills = [solid('color/background', 1)]
  comp.strokes = [solid('color/input', 1)]; comp.strokeWeight = 1; comp.strokeAlign = 'INSIDE'
  var value = makeText('Select value', 14, 'Regular', 'color/foreground', 1)
  value.layoutGrow = 1
  comp.appendChild(value)
  var chevron = figma.createPolygon()
  chevron.pointCount = 3; chevron.resize(10, 6); chevron.rotation = 180
  chevron.fills = [solid('color/muted-foreground', 1)]
  comp.appendChild(chevron)
  return comp
}

async function buildSelect() {
  return combineOrStack('Select', [buildSelectVariant('default'), buildSelectVariant('sm')])
}

async function buildSlider() {
  var comp = component('State=default')
  comp.resize(280, 16); comp.fills = []; comp.clipsContent = false
  var track = figma.createRectangle()
  track.resize(280, 4); track.cornerRadius = 999
  track.fills = [solid('color/muted', 1)]; track.x = 0; track.y = 6
  comp.appendChild(track)
  var range = figma.createRectangle()
  range.resize(140, 4); range.cornerRadius = 999
  range.fills = [solid('color/primary', 1)]; range.x = 0; range.y = 6
  comp.appendChild(range)
  var thumb = figma.createEllipse()
  thumb.resize(12, 12)
  thumb.fills = [solid('color/background', 1)]
  thumb.strokes = [solid('color/ring', 1)]; thumb.strokeWeight = 1
  thumb.x = 134; thumb.y = 2
  comp.appendChild(thumb)
  return combineOrStack('Slider', [comp])
}

function buildAvatarVariant(size) {
  var px = size === 'sm' ? 24 : (size === 'lg' ? 40 : 32)
  var comp = component('Size=' + size, {
    direction: 'HORIZONTAL', primary: 'FIXED', counter: 'FIXED',
    align: 'CENTER', cross: 'CENTER'
  })
  comp.resize(px, px); comp.cornerRadius = px / 2
  comp.fills = [solid('color/muted', 1)]
  comp.strokes = [solid('color/border', 1)]; comp.strokeWeight = 1; comp.strokeAlign = 'INSIDE'
  comp.appendChild(makeText('WT', size === 'sm' ? 12 : 14, 'Medium', 'color/muted-foreground', 1))
  return comp
}

async function buildAvatar() {
  return combineOrStack('Avatar', [buildAvatarVariant('sm'), buildAvatarVariant('default'), buildAvatarVariant('lg')])
}

function buildSeparatorVariant(orientation) {
  var comp = component('Orientation=' + orientation)
  if (orientation === 'horizontal') comp.resize(200, 1); else comp.resize(1, 80)
  comp.fills = [solid('color/border', 1)]
  return comp
}

async function buildSeparator() {
  return combineOrStack('Separator', [buildSeparatorVariant('horizontal'), buildSeparatorVariant('vertical')])
}

async function buildLabel() {
  var comp = component('State=default', {
    direction: 'HORIZONTAL', primary: 'AUTO', counter: 'AUTO',
    gap: 8, align: 'CENTER', cross: 'CENTER'
  })
  comp.fills = []
  comp.appendChild(makeText('Label', 14, 'Medium', 'color/foreground', 1))
  return combineOrStack('Label', [comp])
}
