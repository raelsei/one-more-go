// Turns one mechanic file into a request you can paste into an AI. Links become plain text.
export function request({ name, sees, body }) {
  const part = title => body.split(`**${title}:**`)[1].split(/\n\*\*[^*]+:\*\*/)[0].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replaceAll('**', '').trim();
  return `My game has this problem: ${sees}

First read the project and find where this happens. Then build this mechanic: ${name}.

${part('How to build it')}

Start with: ${part('Start with')}

Avoid this: ${part('When it fails')}

Put the numbers where I can find and change them, and make it possible to switch the whole thing off. Change nothing else. When you are done, tell me what to watch for when someone plays it.`;
}
