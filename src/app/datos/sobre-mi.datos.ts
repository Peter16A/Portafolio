export interface SoftwareItem {
  nombre: string;
  categoria: string;
  icono: string;
}

export const SKILLS_SOBRE_MI: string[] = [
  'UX/UI Design',
  'Information architecture',
  'Design thinking',
  'UX Research',
  'Design systems',
  'Lean UX',
  'Interaction design',
  'Pixel perfect',
  'Agile',
  'Microinteractions',
  'Prototyping'
];

export const SOFTWARE_SOBRE_MI: SoftwareItem[] = [
  { nombre: 'Figma', categoria: 'UX/UI', icono: 'https://cdn.simpleicons.org/figma/F24E1E' },
  { nombre: 'Sketch', categoria: 'UX/UI', icono: 'https://cdn.simpleicons.org/sketch/F7B500' },
  { nombre: 'After Effects', categoria: 'Microinteractions', icono: 'https://cdn.simpleicons.org/adobeaftereffects/9999FF' },
  { nombre: 'Zeplin', categoria: 'Dev handoff', icono: 'https://cdn.simpleicons.org/zeplin/FDBD39' },
  { nombre: 'FigJam', categoria: 'Ideation', icono: 'https://cdn.simpleicons.org/figjam/9B51E0' },
  { nombre: 'Notion', categoria: 'Planning', icono: 'https://cdn.simpleicons.org/notion/111111' },
  { nombre: 'Webflow', categoria: 'Web creation', icono: 'https://cdn.simpleicons.org/webflow/146EF5' },
  { nombre: 'Lookback', categoria: 'User tests', icono: 'https://cdn.simpleicons.org/lookback/FF305B' },
  { nombre: 'Jira', categoria: 'Sprints', icono: 'https://cdn.simpleicons.org/jira/1868DB' },
  { nombre: 'Confluence', categoria: 'Documentation', icono: 'https://cdn.simpleicons.org/confluence/0052CC' },
  { nombre: 'Rotato', categoria: 'Mockups', icono: 'https://cdn.simpleicons.org/rotaryinternational/004B87' },
  { nombre: 'Analytics', categoria: 'Data', icono: 'https://cdn.simpleicons.org/googleanalytics/E37400' }
];
