

export interface Lesson {
  id: string;
  title: string;
  duration: string; // e.g. "09:13"
  videoUrl: string; // e.g. youtube embed url
  isCompleted: boolean;
  description?: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  modules?: Module[]; // Modules can be optional now
}

const staticCourses: Course[] = [
  {
    id: 'brigadeiro-pro',
    title: 'BrigadeiroPRO',
    description: 'A jornada completa para se tornar um mestre confeiteiro de brigadeiros, do zero ao lucro.',
    imageUrl: 'https://i.imgur.com/M2aT70f.jpg',
    modules: [
       {
        id: '1',
        title: 'Introdução ao Mundo dos Brigadeiros',
        description: 'Comece sua jornada aprendendo os fundamentos.',
        imageUrl: 'https://i.imgur.com/9jpMLil.jpg',
        lessons: [
          { id: '1-1', title: 'A História do Brigadeiro', duration: '05:30', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false, description: 'Nesta aula, vamos mergulhar na fascinante história do doce mais amado do Brasil. Entenda suas origens e como ele se tornou um ícone nacional. \n\n- Origem na década de 1940\n- A história por trás do nome\n- Evolução da receita ao longo do tempo' },
          { id: '1-2', title: 'Ingredientes Essenciais', duration: '12:15', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
          { id: '1-3', title: 'O Ponto Perfeito', duration: '08:45', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
        ],
      },
      {
        id: '2',
        title: 'Estratégias de Venda e Marketing',
        description: 'Aprenda a divulgar e vender seus produtos.',
        imageUrl: 'https://i.imgur.com/c1nFY7G.jpg',
        lessons: [
          { id: '2-1', title: 'Criando sua Marca', duration: '10:00', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
          { id: '2-2', title: 'Fotografia de Produtos', duration: '15:20', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
          { id: '2-3', title: 'Vendendo nas Redes Sociais', duration: '11:55', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
        ],
      },
      {
        id: '3',
        title: 'Implementação e Escala do Negócio',
        description: 'Transforme sua paixão em um negócio lucrativo.',
        imageUrl: 'https://i.imgur.com/2Y5i3fu.jpg',
        lessons: [
          { id: '3-1', title: 'Planejamento Financeiro', duration: '14:10', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
          { id: '3-2', title: 'Formalização do Negócio', duration: '07:30', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
          { id: '3-3', title: 'Expandindo o Cardápio', duration: '13:00', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
        ],
      },
      {
        id: '4',
        title: 'Brigadeiros Gourmet Avançados',
        description: 'Explore sabores e texturas exóticas.',
        imageUrl: 'https://i.imgur.com/SKjbIOD.jpg',
        lessons: [
          { id: '4-1', title: 'Técnicas de Saborização', duration: '18:00', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
          { id: '4-2', title: 'Decorações Profissionais', duration: '20:10', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
        ],
      },
      {
        id: '5',
        title: 'Embalagens e Apresentação',
        description: 'Agregue valor ao seu produto com embalagens incríveis.',
        imageUrl: 'https://i.imgur.com/wzI45ob.jpg',
        lessons: [
          { id: '5-1', title: 'Tipos de Embalagens', duration: '09:45', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
          { id: '5-2', title: 'Design e Personalização', duration: '11:00', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
        ],
      },
       {
        id: '6',
        title: 'Fotografia para Confeitaria',
        description: 'Deixe suas fotos tão irresistíveis quanto seus doces.',
        imageUrl: 'https://i.imgur.com/lMh0xdk.jpg',
        lessons: [
           { id: '6-1', title: 'Luz e Composição', duration: '16:30', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
           { id: '6-2', title: 'Edição com Celular', duration: '14:00', videoUrl: 'https://www.youtube.com/embed/INscWwRuq1U', isCompleted: false },
        ],
      },
       {
        id: '8',
        title: 'Em Breve: Dominando o Instagram',
        description: 'Novas aulas a caminho para decolar seu negócio.',
        imageUrl: 'https://i.imgur.com/oH8KOYy.jpg',
        lessons: [],
      },
    ],
  }
];

// --- Static Data Fetchers ---
// These functions simulate fetching data and will be used for the static "BrigadeiroPRO" course.

export async function getStaticCourses(): Promise<Course[]> {
  await new Promise(resolve => setTimeout(resolve, 200));
  return Promise.resolve(staticCourses);
}

export async function getStaticCourseById(id: string): Promise<Course | undefined> {
  await new Promise(resolve => setTimeout(resolve, 200));
  return Promise.resolve(staticCourses.find(c => c.id === id));
}

export async function getStaticModuleById(id: string): Promise<Module | undefined> {
  await new Promise(resolve => setTimeout(resolve, 200));
  for (const course of staticCourses) {
    // Check if course.modules exists before trying to find a module
    if (course.modules) {
      const module = course.modules.find(m => m.id === id);
      if (module) return module;
    }
  }
  return undefined;
}


export async function getStaticCourseByModuleId(moduleId: string): Promise<Course | undefined> {
  await new Promise(resolve => setTimeout(resolve, 100));
  return staticCourses.find(course => course.modules && course.modules.some(module => module.id === moduleId));
}
