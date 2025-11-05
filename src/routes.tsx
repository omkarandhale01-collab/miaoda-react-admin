import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ChatPage from './pages/ChatPage';
import AdminPage from './pages/AdminPage';
import type { ComponentType } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  component: ComponentType;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Home',
    path: '/',
    component: HomePage,
  },
  {
    name: 'Search',
    path: '/search',
    component: SearchPage,
  },
  {
    name: 'Product Detail',
    path: '/product/:id',
    component: ProductDetailPage,
  },
  {
    name: 'AI Chat',
    path: '/chat',
    component: ChatPage,
  },
  {
    name: 'Admin',
    path: '/admin',
    component: AdminPage,
  },
];

export default routes;