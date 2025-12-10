import {
  createRouter,
  createWebHashHistory,
  createWebHistory,
  type RouteLocationNormalized
} from "vue-router";
import routes from "./routes";
import { useCachedViewStoreHook } from "@/store/modules/cached-view";
import { useUserStore } from "@/store/modules/user";
import NProgress from "@/utils/progress";
import setPageTitle from "@/utils/set-page-title";

// 生产环境使用 history 模式，开发环境使用 hash 模式
const router = createRouter({
  history: import.meta.env.PROD ? createWebHistory() : createWebHashHistory(),
  routes
});

export interface toRouteType extends RouteLocationNormalized {
  meta: {
    title?: string;
    noCache?: boolean;
    requiresAuth?: boolean;
  };
}

router.beforeEach((to: toRouteType, from, next) => {
  NProgress.start();

  const userStore = useUserStore();
  const requiresAuth = to.meta?.requiresAuth !== false; // 默认需要认证

  // 检查是否需要认证
  if (requiresAuth && !userStore.isLoggedIn) {
    // 需要登录但未登录，重定向到登录页
    next({
      name: "Login",
      query: { redirect: to.fullPath } // 保存原目标路径
    });
    NProgress.done();
    return;
  }

  // 已登录用户访问登录/注册页，重定向到首页
  if ((to.name === "Login" || to.name === "Register") && userStore.isLoggedIn) {
    next({ name: "Record" });
    NProgress.done();
    return;
  }

  // 路由缓存
  useCachedViewStoreHook().addCachedView(to);
  // 页面 title
  setPageTitle(to.meta.title);
  next();
});

router.afterEach(() => {
  NProgress.done();
});

export default router;
