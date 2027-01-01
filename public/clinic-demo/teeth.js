// Short, general facts for each kind of tooth (index 0 = centre, 6 = back).
const look = { link: 'veneers', linkText: 'ceramic veneers' }, line = { link: 'fill', linkText: 'filling' }, crown = { link: 'crown', linkText: 'crown' }, root = { link: 'root', linkText: 'root canal treatment' }, clean = { link: 'white', linkText: 'cleaning' };
const six = 'Takes the most pressure when you chew. It usually comes in at around age six, behind the baby teeth.', twelve = 'Helps to grind food. It usually comes in at around age twelve.';
const small = 'Decay between the teeth, and sensitivity near the gum.', cracks = 'Decay between the teeth, and cracks beside large fillings.', tartar = 'Tartar behind the tooth, and crowding.', grooves = 'Decay in the grooves, cracks and nerve pain.', back = 'Decay at the back, because a toothbrush hardly reaches it.';
export const TEETH = {
  u0: { name: 'Central incisor', job: 'Cuts food, helps you speak clearly and shows more than any other tooth when you smile.', care: 'Chips from a knock, changes in colour and a gap between the two teeth.', ...look },
  u1: { name: 'Lateral incisor', job: 'Cuts food beside the central incisor and gives the smile its softer line.', care: 'A small or turned tooth, and decay between the teeth.', ...look },
  u2: { name: 'Canine', job: 'Tears food and guides the jaw when it moves left and right.', care: 'Staying hidden in the jaw, a worn tip and receding gums.', ...line },
  u3: { name: 'First premolar', job: 'Works between cutting and grinding, and breaks food up.', care: small, ...crown },
  u4: { name: 'Second premolar', job: 'Helps the molars to grind food.', care: cracks, ...crown },
  u5: { name: 'First molar', job: six, care: grooves, ...root },
  u6: { name: 'Second molar', job: twelve, care: back, ...crown },
  l0: { name: 'Central incisor', job: 'Cuts food together with the upper teeth. It’s the smallest of your permanent teeth.', care: tartar, ...clean },
  l1: { name: 'Lateral incisor', job: 'Helps to cut food and sits beside the central incisor.', care: tartar, ...clean },
  l2: { name: 'Canine', job: 'Tears food. It has a long, strong root.', care: 'A worn tip and receding gums.', ...clean },
  l3: { name: 'First premolar', job: 'Holds food and breaks it up.', care: small, ...crown },
  l4: { name: 'Second premolar', job: 'Helps the molars to grind food.', care: cracks, ...crown },
  l5: { name: 'First molar', job: six, care: grooves, ...root },
  l6: { name: 'Second molar', job: twelve, care: back, ...crown }
};
