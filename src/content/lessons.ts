import type { LessonContent } from './schema';

export const bootCampLessons: LessonContent[] = [
  {
    id: '0.1', title: 'Your computer is a fast, very literal reader', world: 0, track: 'Foundations', durationSeconds: 75,
    reviewItems: ['instruction-is-followed-literally', 'computer-works-in-small-steps', 'program-is-instructions'],
    cards: [
      { id: 'hook', kind: 'predict', text: 'Hook · Guess', interactive: true, prompt: 'Can a computer misunderstand an instruction?', choices: [
        { id: 'a', label: 'Yes, if it is wrong', correct: true, explanation: 'Right. It follows mistakes too.' },
        { id: 'b', label: 'No, it knows what we mean', correct: false, explanation: 'It cannot know an unstated intention.' }
      ] },
      { id: 'show', kind: 'explain', text: 'A program is instructions followed in tiny steps.', interactive: false, visual: 'reader', analogy: 'Like following a recipe, one step at a time.', breakPoint: 'A computer does not improvise.' },
      { id: 'try', kind: 'tapSpot', text: 'Try · Find the instruction chip.', interactive: true, prompt: 'Tap the chip that follows steps.', spots: [
        { id: 'screen', label: 'Screen' }, { id: 'cpu', label: 'CPU chip' }, { id: 'case', label: 'Case' }
      ], answer: 'cpu', explanation: 'CPU means central processing unit, a step reader. It executes; it does not understand goals.' },
      { id: 'check', kind: 'multipleChoice', text: 'Check', interactive: true, prompt: 'Why follow bad steps?', choices: [
        { id: 'literal', label: 'It follows steps', correct: true, explanation: 'Right. It lacks your intent.' },
        { id: 'mind', label: 'It reads minds', correct: false, explanation: 'It cannot read thoughts.' },
        { id: 'random', label: 'It guesses randomly', correct: false, explanation: 'It follows set rules.' }
      ] },
      { id: 'step', kind: 'codeStep', text: 'Try · Step through a program.', interactive: true, prompt: 'Tap Next to follow each step.', lines: [
        { code: 'read 2', note: 'Read the value 2.' }, { code: 'add 3', note: 'Add three.' }, { code: 'show 5', note: 'Show the result, 5.' }
      ] },
      { id: 'type', kind: 'typeValue', text: 'Try · Type the result.', interactive: true, prompt: 'What is 2 + 3?', answer: '5', placeholder: 'Type a number', explanation: 'Two plus three equals five.' },
      { id: 'teaser', kind: 'explain', text: 'Next: meet the four teammates that make an app run.', interactive: false, visual: 'team' }
    ]
  },
  {
    id: '0.2', title: 'The team: CPU, RAM, storage, OS', world: 0, track: 'Foundations', durationSeconds: 85,
    reviewItems: ['cpu-runs-instructions', 'ram-holds-active-work', 'storage-keeps-files', 'os-coordinates-hardware'],
    cards: [
      { id: 'hook', kind: 'predict', text: 'Hook', interactive: true, prompt: 'Where is an app’s active work?', choices: [
        { id: 'ram', label: 'Memory', correct: true, explanation: 'Correct. RAM holds active work.' },
        { id: 'storage', label: 'Saved files', correct: false, explanation: 'Files are long-term storage.' },
        { id: 'cpu', label: 'Screen', correct: false, explanation: 'Screen displays; it does not store.' }
      ] },
      { id: 'show', kind: 'explain', text: 'Four parts share the work.', interactive: false, visual: 'team', analogy: 'Desk analogy: CPU (central processing unit), worker; RAM (random-access memory), tabletop; storage, cabinet; operating system (OS), coordinator.', breakPoint: 'Unlike furniture, parts move data.' },
      { id: 'match', kind: 'match', text: 'Try · Match each job.', interactive: true, prompt: 'Pair each part and job.', pairs: [
        { id: 'cpu', left: 'CPU', right: 'Runs steps', explanation: 'CPU executes instructions.' },
        { id: 'ram', left: 'RAM', right: 'Active work', explanation: 'RAM holds current work.' },
        { id: 'storage', left: 'Storage', right: 'Keeps files', explanation: 'Storage keeps files.' },
        { id: 'os', left: 'OS', right: 'Coordinates', explanation: 'OS coordinates resources.' }
      ] },
      { id: 'check', kind: 'multipleChoice', text: 'Check · Pick one', interactive: true, prompt: 'What does the OS do?', choices: [
        { id: 'coordinate', label: 'Coordinates programs and hardware', correct: true, explanation: 'Right. It manages shared resources.' },
        { id: 'instructions', label: 'Runs every instruction', correct: false, explanation: 'The CPU runs instructions; OS coordinates.' },
        { id: 'permanent', label: 'Keeps files forever', correct: false, explanation: 'Storage keeps files; OS coordinates.' }
      ] },
      { id: 'order', kind: 'order', text: 'Try · Arrange the steps.', interactive: true, prompt: 'Order an app launch.', items: [
        { id: 'os', label: 'OS starts app', explanation: 'OS coordinates start.' },
        { id: 'ram', label: 'Data enters RAM', explanation: 'RAM holds active data.' },
        { id: 'cpu', label: 'CPU follows instructions', explanation: 'CPU runs these steps.' }
      ], answer: ['os', 'ram', 'cpu'] },
      { id: 'teaser', kind: 'explain', text: 'Next: follow what happens from your tap to an open app.', interactive: false, visual: 'launch' }
    ]
  },
  {
    id: '0.3', title: 'What happens when you tap an app (big picture)', world: 0, track: 'Foundations', durationSeconds: 90,
    reviewItems: ['tap-is-input', 'os-starts-program', 'cpu-runs-app-instructions'],
    cards: [
      { id: 'hook', kind: 'predict', text: 'Hook · Guess', interactive: true, prompt: 'You tap an app. Who responds first?', choices: [
        { id: 'os', label: 'Operating system', correct: true, explanation: 'Right. It handles the tap.' },
        { id: 'cpu', label: 'App code', correct: false, explanation: 'The app is not running yet.' },
        { id: 'storage', label: 'Storage', correct: false, explanation: 'Storage holds the app file.' }
      ] },
      { id: 'show', kind: 'explain', text: 'Tap, then app.', interactive: false, visual: 'launch', analogy: 'Your tap is input, like a request to a coordinator. The screen reply is output.', breakPoint: 'The OS is software that follows rules.' },
      { id: 'order', kind: 'order', text: 'Try · Order the steps.', interactive: true, prompt: 'Build the launch sequence.', items: [
        { id: 'tap', label: 'Tap icon', explanation: 'Your tap is input.' },
        { id: 'os', label: 'OS handles tap', explanation: 'OS coordinates launch.' },
        { id: 'ram', label: 'App enters RAM', explanation: 'RAM holds its work.' },
        { id: 'cpu', label: 'CPU runs instructions', explanation: 'CPU follows app steps.' }
      ], answer: ['tap', 'os', 'ram', 'cpu'] },
      { id: 'check', kind: 'multipleChoice', text: 'Check · Name the input', interactive: true, prompt: 'What is your tap?', choices: [
        { id: 'input', label: 'Input', correct: true, explanation: 'Right. It asks the OS to act.' },
        { id: 'storage', label: 'A saved app file', correct: false, explanation: 'That file is on storage.' },
        { id: 'output', label: 'Screen output', correct: false, explanation: 'Output appears after your input.' }
      ] },
      { id: 'swipe', kind: 'swipe', text: 'Try · Swipe true or false.', interactive: true, prompt: '“A tap is output.” Right means true; left means false.', answer: false, trueExplanation: 'A tap is input sent to the OS.', falseExplanation: 'Correct. Output is what the app shows.' },
      { id: 'step', kind: 'codeStep', text: 'Try · Follow the event trail.', interactive: true, prompt: 'Step through the tap.', lines: [
        { code: 'tap icon', note: 'Tap gives input.' }, { code: 'OS: start app', note: 'OS coordinates the request.' }, { code: 'CPU: run steps', note: 'CPU follows app instructions.' }
      ] },
      { id: 'teaser', kind: 'explain', text: 'Boot Camp complete. Next, we’ll zoom in on the tiny bits inside every file.', interactive: false, visual: 'reader' }
    ]
  }
];
