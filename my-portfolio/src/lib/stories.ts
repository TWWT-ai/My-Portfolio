/**
 * The full write-ups at /projects/<slug>. Each slug matches one in projects.ts,
 * which supplies the title, picture, skills and repo link.
 *
 * TO FINISH A STORY: where a part has `todo` and no `text`, only you know the
 * answer. The reminder shows in `npm run dev`; on the deployed site that part is
 * left out completely. Add `text` and it appears.
 */

export type StoryPart = { heading: string; text?: string; todo?: string };
export type Story = {
  slug: string;
  intro: string;
  parts: StoryPart[];
  action?: { label: string; href: string };
};

export const STORIES: Story[] = [
  {
    slug: "rgb-d-gesture-recognition",
    intro: "One network that does three jobs on a single picture.",
    action: { label: "Try the demo", href: "/lab" },
    parts: [
      { heading: "The problem", text: "Find a hand, outline it and name the gesture, without running three separate models." },
      { heading: "My role", text: "I built all of it, from preparing the data to training the network. The detection part and its loss function follow the YOLO paper: I implemented them myself, but I did not design them. The data loading is my own. I had several datasets, so it finds each colour picture first, then uses it to look up the matching depth map and mask." },
      { heading: "How it works", text: "A colour picture and a depth map go into one shared backbone. Three heads then produce a box around the hand, an outline of it, and one of ten gesture names." },
      { heading: "What broke", text: "Webcams have no depth sensor. The first live demo guessed the depth with a second model. Tests showed that feeding in one fixed depth value names gestures just as well and draws better outlines, so the version in the Lab drops the second model and halves the download." },
      { heading: "Result", text: "82.4% accuracy on people the model had never seen, with roughly 20% fewer parameters than three separate models. Without a depth sensor, the smaller version in the Lab names about 68% of 375 unseen test pictures correctly." },
    ],
  },
  {
    slug: "cambridge-battlecode",
    intro: "A bot that plays on its own once the match starts.",
    parts: [
      { heading: "The problem", text: "Draft a team, collect gold and carry gems to altars. The first team to 1,000 gems wins, and nobody can touch the code once a match begins." },
      { heading: "My role", text: "This was a team project, and I designed the game plan: which champion to feed first, what to hunt, and whether to fight back or dodge when enemies show up." },
      { heading: "How it works", text: "The bot is written in C++. It drafts for each map, funnels gold to its strongest champions, then fights as a squad with different rules for each phase of the game." },
      { heading: "What broke", text: "Winning practice matches did not carry over to live matches against top 50 teams. We logged more than 180 experiments, including the ones I rejected, to find out which ideas really helped." },
      { heading: "Result", text: "620 wins from 680 local practice matches across 17 maps.", todo: "add your final competition result." },
    ],
  },
  {
    slug: "nightshift",
    intro: "A SpyHack team project about keeping hospital services running during security updates.",
    parts: [
      { heading: "The problem", text: "Updating a network gateway takes it offline. Which one should go first, and when, without cutting off care?" },
      { heading: "My role", text: "I completed our side challenge, an application that improves the intelligence process. It helps people check the evidence, see what depends on what, and print a briefing." },
      { heading: "How it works", text: "Public vulnerability data meets a made-up hospital network. A solver picks the update times, and a separate checker rebuilds every schedule to confirm it never breaks the rules. No real devices are scanned or changed." },
      { heading: "The hardest part", text: "Finding an idea of our own. What helped was isolating one problem, then solving that." },
      { heading: "Result", text: "Our team of three came third in the event's separate decoding challenge. Each of us won a free month of an online cyber security course." },
    ],
  },
];
