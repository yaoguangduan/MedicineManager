import Layout from "@/layout/index.vue";
import type { RouteRecordRaw } from "vue-router";
import RecordIndex from "@/views/record/index.vue";

const routes: Array<RouteRecordRaw> = [
  // 认证相关路由（无需登录）
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/auth/login.vue"),
    meta: {
      title: "登录",
      requiresAuth: false
    }
  },
  {
    path: "/register",
    name: "Register",
    component: () => import("@/views/auth/register.vue"),
    meta: {
      title: "注册",
      requiresAuth: false
    }
  },
  // 主应用路由（需要登录）
  {
    path: "/",
    name: "root",
    component: Layout,
    redirect: { name: "Record" },
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: "record",
        name: "Record",
        component: RecordIndex,
        meta: {
          title: "录入",
          requiresAuth: true
        }
      },
      {
        path: "statistics",
        name: "Statistics",
        component: () => import("@/views/statistics/index.vue"),
        meta: {
          title: "统计",
          requiresAuth: true
        }
      },
      {
        path: "me",
        name: "Me",
        component: () => import("@/views/profile/index.vue"),
        meta: {
          title: "我的",
          noCache: true,
          requiresAuth: true
        }
      },
      {
        path: "medicine-manager",
        name: "MedicineManager",
        component: () => import("@/views/profile/MedicineManager.vue"),
        meta: {
          title: "药物管理",
          requiresAuth: true
        }
      },
      {
        path: "record-history",
        name: "RecordHistory",
        component: () => import("@/views/profile/RecordHistory.vue"),
        meta: {
          title: "录入记录",
          requiresAuth: true
        }
      },
      {
        path: "record/edit",
        name: "RecordEdit",
        component: () => import("@/views/record/edit.vue"),
        meta: {
          title: "编辑记录",
          requiresAuth: true
        }
      },
      {
        path: "profile",
        name: "Profile",
        component: () => import("@/views/profile/Profile.vue"),
        meta: {
          title: "个人信息",
          requiresAuth: true
        }
      },
      {
        path: "change-password",
        name: "ChangePassword",
        component: () => import("@/views/profile/ChangePassword.vue"),
        meta: {
          title: "修改密码",
          requiresAuth: true
        }
      }
    ]
  },
  // 管理员路由（独立，无需在主应用中显示入口）
  {
    path: "/admin",
    name: "Admin",
    redirect: { name: "AdminUserList" },
    children: [
      {
        path: "users",
        name: "AdminUserList",
        component: () => import("@/views/admin/UserList.vue"),
        meta: {
          title: "用户管理",
          requiresAuth: false
        }
      },
      {
        path: "users/:userId",
        name: "AdminUserDetail",
        component: () => import("@/views/admin/UserDetail.vue"),
        meta: {
          title: "用户详情",
          requiresAuth: false
        }
      },
      {
        path: "users/:userId/medicines",
        name: "AdminUserMedicines",
        component: () => import("@/views/admin/UserMedicines.vue"),
        meta: {
          title: "用户药物",
          requiresAuth: false
        }
      },
      {
        path: "users/:userId/records",
        name: "AdminUserRecords",
        component: () => import("@/views/admin/UserRecords.vue"),
        meta: {
          title: "用户记录",
          requiresAuth: false
        }
      }
    ]
  }
];

export default routes;
