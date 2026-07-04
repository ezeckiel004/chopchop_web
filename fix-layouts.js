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
  const LayoutComponent = route.folder === 'dashboard' ? 'DashboardLayout' : 'AdminLayout';
  const pageContent = `import ${route.component} from "@/components/${route.folder}/${route.component}";
import ${LayoutComponent} from "@/components/${route.folder}/${LayoutComponent}";

export default function Page() {
  return (
    <${LayoutComponent}>
      <${route.component} />
    </${LayoutComponent}>
  );
}
`;
  fs.writeFileSync(path.resolve(__dirname, route.path), pageContent);
  console.log(`Updated ${route.path}`);
});
