export const kit = [
  [
    'Cylinder',
    'The cylinder supplies breathing gas. Ask your guide to walk you through the full equipment check.',
  ],
  ['Regulator', 'The regulator delivers breathing gas through a mouthpiece.'],
  [
    'Buoyancy vest (BCD)',
    'A fitted vest supports the cylinder and helps the diver manage buoyancy.',
  ],
  ['Mask', 'A clear, comfortable seal makes it easier to focus on the reef.'],
  ['Fins', 'A pair of fins helps the diver move efficiently.'],
  ['Dive computer', 'The wrist display tracks information about the dive.'],
  ['Torch', 'A narrow beam brings colour back to the reef after dusk.'],
  ['Wetsuit', 'A fitted layer provides thermal protection.'],
]

export const gearViews = [
  ['Scuba-Tank', 'Front', 'Back'],
  ['Scuba-Regulator-Set'],
  ['BCD', 'Front', 'Back'],
  ['Dive-Mask', 'Front', 'Back'],
  ['Scuba-Fins'],
  ['Dive-Computer', 'Front', 'Back'],
  ['Dive-Torch'],
  ['wetsuit'],
]
const animals: Record<number, string[]> = {
  0: ['Sea-Turtle', 'Left', 'Front', 'Right'],
  1: ['Manta-Ray', 'Left', 'Right', 'Underside'],
  7: ['Octopus', 'Top', 'Underside'],
}
export function references(mode: string, index: number) {
  const entry =
    mode === 'kit' ? gearViews[index] : mode === 'life' ? animals[index] : null
  if (!entry) return []
  const [name, ...labels] = entry
  const path = '/models/' + name
  return labels.length
    ? labels.map((label) => ({ label, src: path + '-' + label + '.webp' }))
    : [{ label: 'Photo', src: path + '.webp' }]
}
