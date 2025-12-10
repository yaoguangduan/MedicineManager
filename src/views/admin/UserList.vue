<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { getAllUsers, type User } from "@/api/admin";
import { showFailToast } from "vant";
import "vant/es/toast/style";

defineOptions({
  name: "AdminUserList"
});

const router = useRouter();
const users = ref<User[]>([]);
const loading = ref(false);

const fetchUsers = async () => {
  loading.value = true;
  try {
    users.value = await getAllUsers();
  } catch (error) {
    console.error("获取用户列表失败:", error);
    showFailToast("获取用户列表失败");
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  router.push({ name: "Me" });
};

const goToUserDetail = (userId: string) => {
  router.push({ name: "AdminUserDetail", params: { userId } });
};

const formatDate = (dateStr: string) => {
  if (!dateStr) {
    return "";
  }
  const date = new Date(dateStr);
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
};

onMounted(() => {
  fetchUsers();
});
</script>

<template>
  <div class="admin-user-list">
    <van-nav-bar
      fixed
      left-arrow
      placeholder
      title="用户管理"
      @click-left="goBack"
    />

    <van-pull-refresh v-model="loading" @refresh="fetchUsers">
      <van-list>
        <van-cell
          v-for="user in users"
          :key="user.id"
          :label="`注册时间: ${formatDate(user.createdAt)}`"
          :title="user.name"
          :value="user.email"
          center
          is-link
          @click="goToUserDetail(user.id)"
        >
          <template #icon>
            <van-icon name="user-o" size="24" style="margin-right: 12px" />
          </template>
        </van-cell>
      </van-list>

      <van-empty v-if="!loading && users.length === 0" description="暂无用户" />
    </van-pull-refresh>
  </div>
</template>

<style lang="less" scoped>
.admin-user-list {
  min-height: 100vh;
}
</style>
