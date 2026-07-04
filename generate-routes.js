const fs = require('fs');
const path = require('path');

const routes = [
  { path: 'app/dashboard/promotions/page.tsx', component: 'PromotionsContent', folder: 'dashboard' },
  { path: 'app/dashboard/posts/page.tsx', component: 'PostsContent', folder: 'dashboard' },
  { path: 'app/dashboard/etablissements/page.tsx', component: 'EtablissementsContent', folder: 'dashboard' },
  { path: 'app/dashboard/fidelite/page.tsx', component: 'FideliteContent', folder: 'dashboard' },
  { path: 'app/dashboard/abonnement/page.tsx', component: 'AbonnementContent', folder: 'dashboard' },
  { path: 'app/dashboard/notifications/page.tsx', component: 'NotificationsContent', folder: 'dashboard' },
  { path: 'app/admin/support/page.tsx', component: 'SupportContent', folder: 'admin' },
  { path: 'app/admin/integrations/page.tsx', component: 'IntegrationsContent', folder: 'admin' },
  { path: 'app/admin/securite/page.tsx', component: 'SecuriteContent', folder: 'admin' },
  { path: 'app/admin/parametres/page.tsx', component: 'ParametresAdminContent', folder: 'admin' },
  { path: 'app/admin/roadmap/page.tsx', component: 'RoadmapContent', folder: 'admin' },
];

routes.forEach(route => {
  // Create directories if they don't exist
  const dir = path.dirname(route.path);
  fs.mkdirSync(dir, { recursive: true });

  // Create page.tsx
  const pageContent = `import ${route.component} from "@/components/${route.folder}/${route.component}";

export default function Page() {
  return <${route.component} />;
}
`;
  fs.writeFileSync(route.path, pageContent);

  // Create placeholder component file for the agents to rewrite
  const compDir = `components/${route.folder}`;
  fs.mkdirSync(compDir, { recursive: true });
  const compPath = `${compDir}/${route.component}.tsx`;
  
  if (!fs.existsSync(compPath)) {
    const compContent = `export default function ${route.component}() {
  return <div>Building ${route.component}...</div>;
}
`;
    fs.writeFileSync(compPath, compContent);
  }
});

console.log('Routes and placeholders generated!');
