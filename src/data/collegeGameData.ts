import type {
  CharacterId,
  CharacterProfile,
  MajorId,
  PlayerStats,
  StoryEvent,
  WeeklyActivity,
} from '../types/game.ts';

export const SCENE_BACKDROPS = {
  quad: '/src/assets/images/campus_quad_autumn_1797484340059.jpg',
  dorm: '/src/assets/images/dorm_study_twilight_1797484340611.jpg',
} as const;

export const MAJORS: Array<{
  id: MajorId;
  tagline: string;
  bonusLabel: string;
  startingStats: PlayerStats;
}> = [
  {
    id: 'Computer Science',
    tagline: 'Late-night labs, algorithmic puzzles, and systems design.',
    bonusLabel: '+8 Academics, +$40 Tech Stipend',
    startingStats: {academics: 62, social: 48, energy: 78, creativity: 50, funds: 140},
  },
  {
    id: 'Film & Media',
    tagline: 'Darkroom reels, campus documentaries, and visual storytelling.',
    bonusLabel: '+12 Creative Spark, +4 Social',
    startingStats: {academics: 52, social: 54, energy: 76, creativity: 64, funds: 100},
  },
  {
    id: 'Literature & Journalism',
    tagline: 'The Waverly Chronicle, late coffeehouses, and sharp prose.',
    bonusLabel: '+6 Academics, +6 Creative Spark',
    startingStats: {academics: 60, social: 52, energy: 76, creativity: 58, funds: 100},
  },
  {
    id: 'Economics & Policy',
    tagline: 'Campus debates, civic strategy, and high-stakes seminars.',
    bonusLabel: '+8 Social, +$60 Fellowship Grant',
    startingStats: {academics: 56, social: 60, energy: 78, creativity: 46, funds: 160},
  },
];

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  leo: {
    id: 'leo',
    name: 'Leo Vance',
    role: 'Dorm Roommate',
    yearOrTitle: 'Freshman',
    majorOrDept: 'Audio Engineering',
    voiceLabel: 'Upbeat & Warm',
    accentHex: '#10B981',
    portraitUrl: '/src/assets/images/char_leo_vance_1797484339611.jpg',
    bio: 'Your roommate in Hawthorne Hall 3B. Always has vinyl spinning, knows where the best midnight waffles are, and refuses to let anyone burn out alone.',
    sampleLine:
      'Welcome to Hawthorne Hall, roomie! Grab your lanyard before the dining hall closes—first waffle round is on me.',
    sampleEmotion: 'enthusiastic and friendly',
  },
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    role: 'Film Club Director',
    yearOrTitle: 'Sophomore',
    majorOrDept: 'Cinema & Visual Arts',
    voiceLabel: 'Witty & Expressive',
    accentHex: '#F59E0B',
    bio: 'Rarely seen without a 35mm camera around her neck. Dry humor, sharp instincts, and quietly searching for someone fearless enough to co-direct the winter showcase.',
    sampleLine:
      'Hold still—the autumn light coming through the quad arch right now is pure gold. Do not blink.',
    sampleEmotion: 'warm and observant',
  },
  priya: {
    id: 'priya',
    name: 'Priya Nair',
    role: 'Chronicle Editor',
    yearOrTitle: 'Junior',
    majorOrDept: 'Honors Journalism',
    voiceLabel: 'Poised & Incisive',
    accentHex: '#EC4899',
    bio: 'Editor-in-Chief of The Waverly Chronicle. Runs on double espresso and integrity, always pushing freshmen to dig deeper than the campus rumors.',
    sampleLine:
      'Every hallway on this campus has a real story hiding beneath the bulletin boards. You just have to ask the second question.',
    sampleEmotion: 'poised and encouraging',
  },
  keller: {
    id: 'keller',
    name: 'Prof. Arthur Keller',
    role: 'Faculty Mentor',
    yearOrTitle: 'Associate Professor',
    majorOrDept: 'Rhetoric & Modern Culture',
    voiceLabel: 'Wry Baritone',
    accentHex: '#60A5FA',
    bio: 'Famous for his Socratic cold-calls and leather-bound notebooks. Tough grader on the surface, endlessly generous during Friday office hours.',
    sampleLine:
      'Please spare me the textbook summary. Tell me what actually surprised you when you read the argument at two in the morning.',
    sampleEmotion: 'wry and thoughtful',
  },
};

export const WEEKLY_ACTIVITIES: WeeklyActivity[] = [
  {
    id: 'seminar_prep',
    title: "Keller's Seminar & Office Hours",
    location: 'Founders Hall, Room 204',
    description: 'Tackle challenging readings and debate thesis ideas with Professor Keller.',
    characterId: 'keller',
    statChanges: {academics: 9, energy: -14, creativity: 3},
    affinityGain: 1,
    vignetteLines: [
      {
        speaker: 'narrator',
        displayText:
          'Sunlight slants across the oak seminar table as Professor Keller taps his fountain pen against your outline.',
      },
      {
        speaker: 'keller',
        displayText:
          'Now that second paragraph has real teeth. Keep sharpening your voice like that and finals week will feel like a formality.',
        spokenText:
          '<breath> Now that second paragraph has real teeth. Keep sharpening your voice like that and finals week will feel like a formality.',
        emotion: 'approving and wry',
      },
    ],
  },
  {
    id: 'chronicle_shift',
    title: 'The Waverly Chronicle Newsroom',
    location: 'Student Union Basement',
    description: 'Fact-check campus dispatches, draft features, and earn a modest print stipend.',
    characterId: 'priya',
    statChanges: {academics: 5, social: 6, energy: -12, funds: 25},
    affinityGain: 1,
    vignetteLines: [
      {
        speaker: 'narrator',
        displayText:
          'Printers hum in the basement newsroom while Priya marks galley proofs with a crisp red pen.',
      },
      {
        speaker: 'priya',
        displayText:
          'Clean sourcing and zero fluff. Here is your coffee stipend—you just earned yourself a front-page byline slot next issue.',
        spokenText:
          'Clean sourcing and zero fluff. <laugh> Here is your coffee stipend—you just earned yourself a front-page byline slot next issue.',
        emotion: 'warm and brisk',
      },
    ],
  },
  {
    id: 'darkroom_session',
    title: '16mm Film Lab & Darkroom',
    location: 'Arts Annex Studio B',
    description: 'Develop autumn photo reels, storyboard scenes, and trade critiques with Maya.',
    characterId: 'maya',
    statChanges: {creativity: 10, social: 4, energy: -12},
    affinityGain: 1,
    vignetteLines: [
      {
        speaker: 'narrator',
        displayText:
          'Under the amber safelight, silver gelatin prints slowly emerge in the developer tray.',
      },
      {
        speaker: 'maya',
        displayText:
          'Okay, I admit it—you actually have an eye for framing. Most people just point and hope.',
        spokenText:
          'Okay, I admit it—you actually have an eye for framing. <breath> Most people just point and hope.',
        emotion: 'impressed and amused',
      },
    ],
  },
  {
    id: 'quad_jam',
    title: 'Quad Hangout & Diner Run',
    location: 'North Quad & Starlight Diner',
    description: 'Unwind with Leo, swap playlists on the quad lawn, and meet upperclassmen.',
    characterId: 'leo',
    statChanges: {social: 10, energy: -8, creativity: 4, funds: -15},
    affinityGain: 1,
    vignetteLines: [
      {
        speaker: 'narrator',
        displayText:
          'Maple leaves drift across the quad grass while Leo passes you one side of his studio headphones.',
      },
      {
        speaker: 'leo',
        displayText:
          'Listen to this bassline! Half the dorm is heading to the diner after sunset—come clear your head for an hour.',
        spokenText:
          'Listen to this bassline! <laugh> Half the dorm is heading to the diner after sunset—come clear your head for an hour.',
        emotion: 'cheerful and energetic',
      },
    ],
  },
  {
    id: 'dorm_recharge',
    title: 'Campus Café Shift & Dorm Reset',
    location: 'Bean & Brick Café / Hawthorne 3B',
    description: 'Catch up on sleep, tidy your desk, and cover a quick espresso-bar shift.',
    characterId: 'leo',
    statChanges: {energy: 24, funds: 35, academics: 2},
    affinityGain: 0,
    vignetteLines: [
      {
        speaker: 'narrator',
        displayText:
          'A quiet afternoon behind the espresso bar and an early night by your brass desk lamp restore your rhythm.',
      },
      {
        speaker: 'leo',
        displayText:
          'Look at you actually sleeping before midnight. Truly a rare campus miracle.',
        spokenText:
          '<laugh> Look at you actually sleeping before midnight. Truly a rare campus miracle.',
        emotion: 'playful and relaxed',
      },
    ],
  },
];

export const STORY_EVENTS: StoryEvent[] = [
  {
    week: 1,
    title: 'Move-In & The Midnight Fire Drill',
    location: 'Hawthorne Hall Quad',
    backdrop: 'quad',
    featuredCharacters: ['leo', 'maya'],
    openingLines: [
      {
        speaker: 'narrator',
        displayText:
          'Week One at Waverly University smells like damp brick, freshly printed syllabi, and burnt popcorn. At 11:40 PM, the dorm alarm jolts the entire freshman quad onto the cobblestones.',
      },
      {
        speaker: 'leo',
        displayText:
          'Okay, rule number one of college: never trust a third-floor microwave after eleven. At least I grabbed my headphones—and your jacket!',
        spokenText:
          'Okay, rule number one of college: never trust a third-floor microwave after eleven. <laugh> At least I grabbed my headphones—and your jacket!',
        emotion: 'amused and energetic',
      },
      {
        speaker: 'maya',
        displayText:
          'Shutter click. That terrified freshman expression right there is going straight into my orientation reel. Unless you two want to rescue the night instead of shivering on the lawn?',
        spokenText:
          '<breath> That terrified freshman expression right there is going straight into my orientation reel. Unless you two want to rescue the night instead of shivering on the lawn?',
        emotion: 'teasing and curious',
      },
    ],
    choices: [
      {
        id: 'w1_diner',
        label: 'Lead everyone to the 24-hour diner for pancakes',
        hint: '+Social · +Leo & +Maya Bond · -$15',
        statChanges: {social: 8, energy: -8, funds: -15},
        affinityChanges: {leo: 2, maya: 1},
        outcomeLines: [
          {
            speaker: 'leo',
            displayText:
              'Now that is executive leadership! First booth by the window is ours—and Maya, you are officially documenting our first Waverly tradition.',
            spokenText:
              'Now that is executive leadership! <laugh> First booth by the window is ours.',
            emotion: 'delighted',
          },
        ],
        journalSummary: 'Turned a chaotic Week 1 fire drill into a midnight pancake pact with Leo and Maya.',
      },
      {
        id: 'w1_camera',
        label: 'Help Maya interview sleepy students for her film reel',
        hint: '+Creative Spark · +Maya Bond · -Energy',
        statChanges: {creativity: 9, social: 4, energy: -10},
        affinityChanges: {maya: 2},
        outcomeLines: [
          {
            speaker: 'maya',
            displayText:
              'You actually know how to get strangers to drop their guard on camera. Swing by the darkroom tomorrow—we might have something here.',
            spokenText:
              'You actually know how to get strangers to drop their guard on camera. <breath> Swing by the darkroom tomorrow—we might have something here.',
            emotion: 'warmly impressed',
          },
        ],
        journalSummary: 'Co-produced candid orientation interviews with Maya on the quad lawn.',
      },
      {
        id: 'w1_sleep',
        label: 'Head back early and organize tomorrow’s class schedule',
        hint: '+Academics · +Energy',
        statChanges: {academics: 7, energy: 10},
        affinityChanges: {keller: 1},
        outcomeLines: [
          {
            speaker: 'narrator',
            displayText:
              'While the hallway echoes with laughter, you pin your syllabus to the corkboard and greet morning orientation rested and razor-sharp.',
          },
        ],
        journalSummary: 'Kept a cool head during the move-in drill and started classes ahead of the curve.',
      },
    ],
  },
  {
    week: 2,
    title: "Keller's Cold-Call Seminar",
    location: 'Founders Lecture Hall',
    backdrop: 'dorm',
    featuredCharacters: ['keller', 'priya'],
    openingLines: [
      {
        speaker: 'narrator',
        displayText:
          'Rain drums against the arched windows of Founders Hall. Professor Keller closes his leather notebook and scans the quiet rows of freshmen.',
      },
      {
        speaker: 'keller',
        displayText:
          'Everyone agrees the essay in your packet is persuasive. Which means nobody read closely enough to see where the author hides a contradiction. Go ahead—challenge the room.',
        spokenText:
          'Everyone agrees the essay in your packet is persuasive. <breath> Which means nobody read closely enough to see where the author hides a contradiction. Go ahead—challenge the room.',
        emotion: 'challenging and incisive',
      },
      {
        speaker: 'priya',
        displayText:
          'Psst—page four, second footnote. Take the shot if you see it.',
        spokenText:
          'Psst—page four, second footnote. Take the shot if you see it.',
        emotion: 'whispered and encouraging',
      },
    ],
    choices: [
      {
        id: 'w2_bold_debate',
        label: 'Raise your hand and dismantle the author’s hidden premise',
        hint: '+Academics · +Keller & +Priya Bond · -Energy',
        statChanges: {academics: 10, creativity: 4, energy: -10},
        affinityChanges: {keller: 2, priya: 1},
        outcomeLines: [
          {
            speaker: 'keller',
            displayText:
              'Well spotted! Most students treat print like scripture in September. Remember that skepticism—it will serve you well at Waverly.',
            spokenText:
              '<laugh> Well spotted! Most students treat print like scripture in September. Remember that skepticism—it will serve you well at Waverly.',
            emotion: 'delighted and approving',
          },
        ],
        journalSummary: 'Nailed Professor Keller’s cold-call in Founders Hall and caught Priya’s attention.',
      },
      {
        id: 'w2_creative_angle',
        label: 'Reframe the essay through a modern campus story',
        hint: '+Creative Spark · +Social · +Keller Bond',
        statChanges: {creativity: 9, social: 5, academics: 4, energy: -8},
        affinityChanges: {keller: 1, maya: 1},
        outcomeLines: [
          {
            speaker: 'priya',
            displayText:
              'Okay, turning a nineteenth-century treatise into a dining hall analogy was actually brilliant. The Chronicle could use a voice like yours.',
            spokenText:
              '<laugh> Turning a nineteenth-century treatise into a dining hall analogy was actually brilliant. The Chronicle could use a voice like yours.',
            emotion: 'impressed and warm',
          },
        ],
        journalSummary: 'Won over the seminar room by connecting classic theory to everyday campus life.',
      },
      {
        id: 'w2_notes',
        label: 'Stay quiet in class and compare notes with Priya afterward',
        hint: '+Priya Bond · +Energy',
        statChanges: {academics: 4, energy: 4, social: 4},
        affinityChanges: {priya: 2},
        outcomeLines: [
          {
            speaker: 'priya',
            displayText:
              'You caught every nuance in the margins without saying a word out loud. Come grab espresso with me before my newsroom meeting.',
            spokenText:
              'You caught every nuance in the margins without saying a word out loud. Come grab espresso with me before my newsroom meeting.',
            emotion: 'warm and appreciative',
          },
        ],
        journalSummary: 'Paired up with Priya over post-lecture espresso to dissect the seminar reading.',
      },
    ],
  },
  {
    week: 3,
    title: 'The Chronicle Print Deadline',
    location: 'Student Union Basement',
    backdrop: 'dorm',
    featuredCharacters: ['priya', 'leo'],
    openingLines: [
      {
        speaker: 'narrator',
        displayText:
          'Thirty minutes before the Wednesday press deadline, Priya uncovers an unverified tip claiming the university plans to close the historic observatory.',
      },
      {
        speaker: 'priya',
        displayText:
          'If we print this rumor tonight, we double our readership—but if the budget memo is outdated, we burn our credibility on page one. What is your call?',
        spokenText:
          '<breath> If we print this rumor tonight, we double our readership—but if the budget memo is outdated, we burn our credibility on page one. What is your call?',
        emotion: 'urgent and earnest',
      },
    ],
    choices: [
      {
        id: 'w3_verify',
        label: 'Pull an extra hour to verify the registrar’s archive first',
        hint: '+Academics · +Priya Bond · -Energy',
        statChanges: {academics: 9, energy: -14, social: 3},
        affinityChanges: {priya: 3},
        outcomeLines: [
          {
            speaker: 'priya',
            displayText:
              'Thank goodness you insisted on checking the annex log! They are restoring the dome, not demolishing it. That kind of discipline makes a real journalist.',
            spokenText:
              '<breath> Thank goodness you insisted on checking the annex log! They are restoring the dome, not demolishing it. That kind of discipline makes a real journalist.',
            emotion: 'relieved and grateful',
          },
        ],
        journalSummary: 'Saved The Waverly Chronicle from printing an unverified observatory rumor.',
      },
      {
        id: 'w3_human_story',
        label: 'Pivot the page to an interview with the astronomy club',
        hint: '+Creative Spark · +Social · +Maya & +Priya Bond',
        statChanges: {creativity: 8, social: 7, energy: -10},
        affinityChanges: {priya: 2, maya: 1},
        outcomeLines: [
          {
            speaker: 'priya',
            displayText:
              'Heart, accuracy, and Maya’s night-sky photos right on the fold. Honestly, this is our strongest issue all semester.',
            spokenText:
              'Heart, accuracy, and Maya’s night-sky photos right on the fold. <laugh> Honestly, this is our strongest issue all semester.',
            emotion: 'proud and warm',
          },
        ],
        journalSummary: 'Reshaped the print edition around a human-interest feature on the campus observatory.',
      },
      {
        id: 'w3_leo_tip',
        label: 'Call Leo to bring coffee and rally the layout crew',
        hint: '+Energy · +Social · +Leo Bond',
        statChanges: {social: 8, energy: 6, funds: -10},
        affinityChanges: {leo: 2, priya: 1},
        outcomeLines: [
          {
            speaker: 'leo',
            displayText:
              'Special delivery! Four caramel lattes and a fresh playlist so nobody passes out on the layout keyboards.',
            spokenText:
              'Special delivery! <laugh> Four caramel lattes and a fresh playlist so nobody passes out on the layout keyboards.',
            emotion: 'cheerful',
          },
        ],
        journalSummary: 'Brought Leo’s late-night coffee brigade to keep the Chronicle staff going.',
      },
    ],
  },
  {
    week: 4,
    title: 'Blackout in the Darkroom',
    location: 'Arts Annex Studio B',
    backdrop: 'dorm',
    featuredCharacters: ['maya'],
    openingLines: [
      {
        speaker: 'narrator',
        displayText:
          'An October gale knocks out power across North Quad, plunging the campus arts annex into quiet candlelight.',
      },
      {
        speaker: 'maya',
        displayText:
          'Well, there goes my editing timeline. Wait—actually, listen to the rain against the skylight. Most people transfer or coast through freshman year. Tell me honestly: what do you want to build here?',
        spokenText:
          'Well, there goes my editing timeline. <breath> Wait—actually, listen to the rain against the skylight. Tell me honestly: what do you want to build here?',
        emotion: 'reflective and candid',
      },
    ],
    choices: [
      {
        id: 'w4_film_pact',
        label: 'Offer to co-create an autumn campus short film with her',
        hint: '+Creative Spark · +Maya Bond · -Energy',
        statChanges: {creativity: 12, social: 5, energy: -10},
        affinityChanges: {maya: 3},
        outcomeLines: [
          {
            speaker: 'maya',
            displayText:
              'Careful, I hold people to darkroom promises. Shake on it—we start shooting golden hour on the quad next week.',
            spokenText:
              '<laugh> Careful, I hold people to darkroom promises. Shake on it—we start shooting golden hour on the quad next week.',
            emotion: 'excited and genuine',
          },
        ],
        journalSummary: 'Made a rainstorm pact with Maya to co-produce a Waverly autumn short film.',
      },
      {
        id: 'w4_lantern_walk',
        label: 'Grab flashlights and capture the storm-lit quad together',
        hint: '+Social · +Creative Spark · +Maya Bond',
        statChanges: {social: 8, creativity: 7, energy: -8},
        affinityChanges: {maya: 2},
        outcomeLines: [
          {
            speaker: 'maya',
            displayText:
              'Look at the wet cobblestones reflecting the clocktower! Nights like this are why I chose Waverly.',
            spokenText:
              '<gasp> Look at the wet cobblestones reflecting the clocktower! Nights like this are why I chose Waverly.',
            emotion: 'awed and happy',
          },
        ],
        journalSummary: 'Explored the blacked-out quad with Maya by flashlight, snapping once-in-a-semester shots.',
      },
      {
        id: 'w4_study_candles',
        label: 'Share your thermos and trade honest fears about midterms',
        hint: '+Energy · +Academics · +Maya Bond',
        statChanges: {energy: 10, academics: 5},
        affinityChanges: {maya: 2},
        outcomeLines: [
          {
            speaker: 'maya',
            displayText:
              'You are way easier to talk to than you let on in Week One. Thanks for actually listening instead of rushing off.',
            spokenText:
              'You are way easier to talk to than you let on in Week One. <breath> Thanks for actually listening instead of rushing off.',
            emotion: 'soft and grateful',
          },
        ],
        journalSummary: 'Shared a quiet storm-night conversation with Maya in the arts annex.',
      },
    ],
  },
  {
    week: 5,
    title: 'Midterm Crunch & The Waffle Intervention',
    location: 'Hawthorne Hall 3B',
    backdrop: 'dorm',
    featuredCharacters: ['leo', 'keller'],
    openingLines: [
      {
        speaker: 'narrator',
        displayText:
          'Midterm week arrives in a blizzard of highlighters and index cards. Leo knocks on your desk with a plate of warm waffles.',
      },
      {
        speaker: 'leo',
        displayText:
          'Pause the flashcards! If you stare at that screen for one more hour, your brain is going to turn into lukewarm cafeteria soup. Split a break with me or are we pulling a heroic all-nighter?',
        spokenText:
          'Pause the flashcards! <laugh> If you stare at that screen for one more hour, your brain is going to turn into lukewarm cafeteria soup. Split a break with me or are we pulling a heroic all-nighter?',
        emotion: 'caring and playful',
      },
    ],
    choices: [
      {
        id: 'w5_flashcards_together',
        label: 'Turn the break into a fast-paced quiz duel with Leo',
        hint: '+Academics · +Social · +Leo Bond',
        statChanges: {academics: 9, social: 6, energy: -6},
        affinityChanges: {leo: 2},
        outcomeLines: [
          {
            speaker: 'leo',
            displayText:
              'Wait—I actually remember half of Keller’s lecture now! Best roommate study hack ever.',
            spokenText:
              '<laugh> Wait—I actually remember half of Keller’s lecture now! Best roommate study hack ever.',
            emotion: 'surprised and happy',
          },
        ],
        journalSummary: 'Turned midterm panic into a high-energy quiz duel with Leo over late-night waffles.',
      },
      {
        id: 'w5_rest_smart',
        label: 'Close the laptop early and get eight real hours of sleep',
        hint: '+Energy · +Academics',
        statChanges: {energy: 22, academics: 6},
        affinityChanges: {leo: 1, keller: 1},
        outcomeLines: [
          {
            speaker: 'keller',
            displayText:
              'You walked into the midterm looking human while half the row looked haunted. Smart preparation always beats midnight panic.',
            spokenText:
              'You walked into the midterm looking human while half the row looked haunted. Smart preparation always beats midnight panic.',
            emotion: 'approving',
          },
        ],
        journalSummary: 'Chose sleep over cramming before midterms and aced the morning exam with a clear mind.',
      },
      {
        id: 'w5_deep_dive',
        label: 'Power through and write an extra-credit synthesis essay',
        hint: '++Academics · -Energy · +Keller Bond',
        statChanges: {academics: 14, creativity: 4, energy: -20},
        affinityChanges: {keller: 2},
        requiresEnergy: 20,
        outcomeLines: [
          {
            speaker: 'keller',
            displayText:
              'Extraordinary depth on page three. Take a breath this weekend—you have officially earned it.',
            spokenText:
              'Extraordinary depth on page three. <breath> Take a breath this weekend—you have officially earned it.',
            emotion: 'deeply impressed',
          },
        ],
        journalSummary: 'Pulled a focused deep-dive to submit an extra-credit essay that wowed Prof. Keller.',
      },
    ],
  },
  {
    week: 6,
    title: 'Autumn Bonfire & Quad Open Mic',
    location: 'Waverly Central Quad',
    backdrop: 'quad',
    featuredCharacters: ['leo', 'maya', 'priya'],
    openingLines: [
      {
        speaker: 'narrator',
        displayText:
          'Midterms are behind you, and golden lanterns swing above Central Quad for Homecoming Open Mic. Leo’s hands are shaking slightly around his guitar strap.',
      },
      {
        speaker: 'leo',
        displayText:
          'Okay, breathe. Half the sophomore class is out there. Tell me you are staying near the front row when I go up?',
        spokenText:
          '<breath> Okay, breathe. Half the sophomore class is out there. Tell me you are staying near the front row when I go up?',
        emotion: 'nervous and hopeful',
      },
    ],
    choices: [
      {
        id: 'w6_stage_support',
        label: 'Join Leo on stage to introduce his song and run the backing track',
        hint: '++Social · +Leo Bond · +Creative Spark',
        statChanges: {social: 12, creativity: 7, energy: -12},
        affinityChanges: {leo: 3, maya: 1},
        outcomeLines: [
          {
            speaker: 'leo',
            displayText:
              'Did you hear the quad cheer on that chorus?! I could not have stepped up to that mic without you!',
            spokenText:
              '<laugh> Did you hear the quad cheer on that chorus?! I could not have stepped up to that mic without you!',
            emotion: 'ecstatic',
          },
        ],
        journalSummary: 'Backed up Leo at the Homecoming Open Mic to thunderous cheers across the quad.',
      },
      {
        id: 'w6_press_interview',
        label: 'Cover the festival behind the scenes with Priya and Maya',
        hint: '+Creative Spark · +Academics · +Maya & +Priya Bond',
        statChanges: {creativity: 9, academics: 6, social: 6, energy: -10},
        affinityChanges: {priya: 2, maya: 2},
        outcomeLines: [
          {
            speaker: 'priya',
            displayText:
              'Front-page photo spread locked in. Even Leo’s guitar solo made the centerfold!',
            spokenText:
              'Front-page photo spread locked in. <laugh> Even Leo’s guitar solo made the centerfold!',
            emotion: 'bright and pleased',
          },
        ],
        journalSummary: 'Captured the Homecoming bonfire story with Priya’s words and Maya’s lens.',
      },
      {
        id: 'w6_cider_network',
        label: 'Mingle by the cider stand and introduce your friends together',
        hint: '+Social · +Energy · All Bonds +1',
        statChanges: {social: 9, energy: 6, funds: -10},
        affinityChanges: {leo: 1, maya: 1, priya: 1},
        outcomeLines: [
          {
            speaker: 'maya',
            displayText:
              'Somehow you turned three completely different campus circles into one noisy table. That is a real talent.',
            spokenText:
              '<laugh> Somehow you turned three completely different campus circles into one noisy table. That is a real talent.',
            emotion: 'fond and amused',
          },
        ],
        journalSummary: 'Brought Leo, Maya, and Priya together around the bonfire cider stand.',
      },
    ],
  },
  {
    week: 7,
    title: "The Dean's Showcase Invitation",
    location: 'Founders Hall & Quad Arch',
    backdrop: 'quad',
    featuredCharacters: ['keller', 'maya', 'priya'],
    openingLines: [
      {
        speaker: 'narrator',
        displayText:
          'Crisp November air settles over Waverly. Word spreads that the Dean’s Autumn Showcase has one freshman spotlight slot left—and three people are pulling you in three directions.',
      },
      {
        speaker: 'keller',
        displayText:
          'I have nominated your analytical portfolio for the academic colloquium. Meanwhile, Maya tells me you are co-directing a film, and Priya wants you moderating the campus panel. Choose what represents you best.',
        spokenText:
          'I have nominated your analytical portfolio for the academic colloquium. <breath> Meanwhile, Maya tells me you are co-directing a film, and Priya wants you moderating the campus panel. Choose what represents you best.',
        emotion: 'serious and proud',
      },
    ],
    choices: [
      {
        id: 'w7_colloquium',
        label: "Present your thesis paper at Keller's Academic Colloquium",
        hint: '++Academics · +Keller Bond · +$50 Honorarium',
        statChanges: {academics: 13, energy: -14, funds: 50},
        affinityChanges: {keller: 3, priya: 1},
        outcomeLines: [
          {
            speaker: 'keller',
            displayText:
              'When the department chair leans forward during a freshman presentation, you know the work speaks for itself. Bravo.',
            spokenText:
              'When the department chair leans forward during a freshman presentation, you know the work speaks for itself. <breath> Bravo.',
            emotion: 'proud and warm',
          },
        ],
        journalSummary: 'Delivered a standout freshman colloquium talk under Professor Keller’s mentorship.',
      },
      {
        id: 'w7_premiere',
        label: 'Premiere the Waverly Quad short film with Maya',
        hint: '++Creative Spark · +Maya Bond · +Social',
        statChanges: {creativity: 14, social: 7, energy: -14},
        affinityChanges: {maya: 3, leo: 1},
        outcomeLines: [
          {
            speaker: 'maya',
            displayText:
              'Did you see the room stay silent through the credits?! We actually pulled off something unforgettable.',
            spokenText:
              '<gasp> Did you see the room stay silent through the credits?! We actually pulled off something unforgettable.',
            emotion: 'thrilled and moved',
          },
        ],
        journalSummary: 'Premiered the Waverly short film with Maya to a standing ovation in the arts theater.',
      },
      {
        id: 'w7_panel',
        label: 'Moderate the live student town-hall for The Chronicle',
        hint: '++Social · +Academics · +Priya Bond',
        statChanges: {social: 12, academics: 7, energy: -14},
        affinityChanges: {priya: 3, keller: 1},
        outcomeLines: [
          {
            speaker: 'priya',
            displayText:
              'You kept the dean and the student union talking honestly for ninety minutes straight. Next year, you are running the desk.',
            spokenText:
              'You kept the dean and the student union talking honestly for ninety minutes straight. <laugh> Next year, you are running the desk.',
            emotion: 'admiring and joyful',
          },
        ],
        journalSummary: 'Moderated The Chronicle’s campus town-hall with poise and earned Priya’s highest praise.',
      },
    ],
  },
  {
    week: 8,
    title: 'Finals Week & First Snow Eve',
    location: 'Waverly Clocktower Quad',
    backdrop: 'quad',
    featuredCharacters: ['leo', 'maya', 'priya', 'keller'],
    openingLines: [
      {
        speaker: 'narrator',
        displayText:
          'Final exams wrap up just as the first quiet frost touches the Waverly clocktower. Across the brick walkways, bags are packed and voices linger before winter break.',
      },
      {
        speaker: 'priya',
        displayText:
          'Final issue is off to print, exams are stamped, and somehow we all survived Freshman Fall intact.',
        spokenText:
          '<breath> Final issue is off to print, exams are stamped, and somehow we all survived Freshman Fall intact.',
        emotion: 'warm and relieved',
      },
      {
        speaker: 'leo',
        displayText:
          'One last walk across the quad before trains leave tomorrow morning. How are we closing out semester one?',
        spokenText:
          'One last walk across the quad before trains leave tomorrow morning. <laugh> How are we closing out semester one?',
        emotion: 'nostalgic and warm',
      },
    ],
    choices: [
      {
        id: 'w8_celebration',
        label: 'Host a farewell cocoa toast with Leo, Maya, and Priya',
        hint: '+Social · +Energy · Deepen Friendships',
        statChanges: {social: 10, energy: 12, creativity: 5},
        affinityChanges: {leo: 2, maya: 2, priya: 2},
        outcomeLines: [
          {
            speaker: 'maya',
            displayText:
              'Alright, one last snapshot by the archway—everyone lean in. See you in January, Waverly.',
            spokenText:
              'Alright, one last snapshot by the archway—everyone lean in. <laugh> See you in January, Waverly.',
            emotion: 'affectionate and bright',
          },
        ],
        journalSummary: 'Closed out Fall Semester laughing by the clocktower archway with Leo, Maya, and Priya.',
      },
      {
        id: 'w8_final_polish',
        label: 'Finish your final capstone reflection with Professor Keller',
        hint: '+Academics · +Keller Bond · +Creative Spark',
        statChanges: {academics: 10, creativity: 6, energy: -6},
        affinityChanges: {keller: 2},
        outcomeLines: [
          {
            speaker: 'keller',
            displayText:
              'You arrived in September looking for answers and you are leaving December asking far better questions. Have a wonderful break.',
            spokenText:
              'You arrived in September looking for answers and you are leaving December asking far better questions. <breath> Have a wonderful break.',
            emotion: 'warmly proud',
          },
        ],
        journalSummary: 'Submitted a luminous final seminar reflection and earned Prof. Keller’s parting praise.',
      },
      {
        id: 'w8_solo_walk',
        label: 'Take a quiet solo walk through the autumn quad to journal',
        hint: '+Creative Spark · +Energy · +Academics',
        statChanges: {creativity: 9, energy: 14, academics: 5},
        affinityChanges: {maya: 1, priya: 1},
        outcomeLines: [
          {
            speaker: 'narrator',
            displayText:
              'As the clocktower chimes five, you tuck your notebook under your arm—no longer a stranger finding the right hallway, but someone who belongs here.',
          },
        ],
        journalSummary: 'Walked the twilight quad alone, savoring how much had changed since move-in night.',
      },
    ],
  },
];

export function computeGpa(academics: number): string {
  const clamped = Math.max(0, Math.min(100, academics));
  const gpa = 1.6 + (clamped / 100) * 2.4;
  return Math.min(4.0, gpa).toFixed(2);
}

export function getSemesterTitle(stats: PlayerStats): {
  title: string;
  subtitle: string;
} {
  const {academics, social, creativity} = stats;
  if (academics >= 82 && social >= 70 && creativity >= 68) {
    return {
      title: 'Renaissance Scholar of Waverly',
      subtitle: 'Balanced scholarship, vibrant friendships, and bold creative voice across every week.',
    };
  }
  if (academics >= 80) {
    return {
      title: "Dean's List Strategist",
      subtitle: 'Commanded seminars, sharpened every argument, and earned deep faculty respect.',
    };
  }
  if (creativity >= 76) {
    return {
      title: 'Quad Auteur & Storyteller',
      subtitle: 'Turned dorm blackouts, film reels, and late-night drafts into unforgettable campus art.',
    };
  }
  if (social >= 76) {
    return {
      title: 'Heart of Hawthorne Hall',
      subtitle: 'Wove classmates, roommates, and clubs into a lifelong freshman circle.',
    };
  }
  return {
    title: 'Resilient Freshman Explorer',
    subtitle: 'Navigated deadlines, coffee runs, and new horizons with steady curiosity.',
  };
}
