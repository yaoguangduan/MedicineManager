<script lang="ts" setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/store/modules/user";
import { useDarkModeStoreHook } from "@/store/modules/dark-mode";
import { useToggleDarkMode } from "@/composables/useToggleDarkMode";
import { showConfirmDialog } from "vant";
import "vant/es/dialog/style";

defineOptions({
  name: "Me"
});

const router = useRouter();
const userStore = useUserStore();
const darkModeStore = useDarkModeStoreHook();
const darkMode = computed(() => darkModeStore.darkMode);

const handleToggleTheme = (event: MouseEvent) => {
  useToggleDarkMode(event);
};

const handleLogout = async () => {
  try {
    await showConfirmDialog({
      title: "确认退出",
      message: "确定要退出登录吗？"
    });
    userStore.logout();
    router.push({ name: "Login" });
  } catch (error) {
    // 用户取消
  }
};
</script>

<template>
  <div class="about-page" style="padding-top: 16px">
    <!-- 用户信息卡片 -->
    <van-cell-group>
      <van-cell :title="userStore.user?.name" center>
        <template #icon>
          <van-icon name="contact" size="20" style="margin-right: 12px" />
        </template>
      </van-cell>
      <van-cell :value="userStore.user?.email" center title="邮箱" />
    </van-cell-group>

    <!-- 账户操作 -->
    <van-cell-group>
      <van-cell
        center
        is-link
        title="个人信息"
        @click="router.push({ name: 'Profile' })"
      >
        <template #icon>
          <van-icon name="manager-o" size="20" style="margin-right: 12px" />
        </template>
      </van-cell>
      <van-cell center is-link title="切换主题" @click="handleToggleTheme">
        <template #icon>
          <van-icon
            :name="darkMode ? 'star' : 'star-o'"
            size="20"
            style="margin-right: 12px"
          />
        </template>
        <template #value>
          <span :style="{ color: darkMode ? '#ffd21e' : '#969799' }">
            {{ darkMode ? "深色模式" : "浅色模式" }}
          </span>
        </template>
      </van-cell>
      <!-- 管理员入口（仅root用户可见） -->
      <van-cell
        v-if="userStore.user?.name === 'root'"
        center
        is-link
        title="后台管理"
        @click="router.push({ name: 'AdminUserList' })"
      >
        <template #icon>
          <van-icon
            name="shield-o"
            size="20"
            style="margin-right: 12px; color: #1989fa"
          />
        </template>
      </van-cell>
      <van-cell center is-link title="退出登录" @click="handleLogout">
        <template #icon>
          <van-icon
            name="warning-o"
            size="20"
            style="margin-right: 12px; color: #ee0a24"
          />
        </template>
      </van-cell>
    </van-cell-group>

    <!-- 功能菜单 -->
    <van-cell-group>
      <van-cell
        center
        is-link
        title="药物管理"
        @click="router.push({ name: 'MedicineManager' })"
      >
        <template #icon>
          <van-icon name="bag-o" size="20" style="margin-right: 12px" />
        </template>
      </van-cell>
      <van-cell
        center
        is-link
        title="录入历史"
        @click="router.push({ name: 'RecordHistory' })"
      >
        <template #icon>
          <van-icon name="records-o" size="20" style="margin-right: 12px" />
        </template>
      </van-cell>
    </van-cell-group>
  </div>
</template>

<style lang="less" scoped>
.about-page {
  min-height: 100vh;

  .van-cell-group {
    margin-bottom: 12px;
  }
}
</style>
