<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getUserById, type User } from "@/api/admin";
import { showFailToast } from "vant";
import "vant/es/toast/style";

defineOptions({
  name: "AdminUserDetail"
});

const router = useRouter();
const route = useRoute();
const user = ref<User | null>(null);
const loading = ref(false);

const userId = route.params.userId as string;

const fetchUserDetail = async () => {
  loading.value = true;
  try {
    user.value = await getUserById(userId);
  } catch (error) {
    console.error("获取用户信息失败:", error);
    showFailToast("获取用户信息失败");
  } finally {
    loading.value = false;
  }
};

const goToMedicines = () => {
  router.push({ name: "AdminUserMedicines", params: { userId } });
};

const goToRecords = () => {
  router.push({ name: "AdminUserRecords", params: { userId } });
};

const goBack = () => {
  router.back();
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
  fetchUserDetail();
});
</script>

<template>
  <div class="admin-user-detail">
    <van-nav-bar
      fixed
      left-arrow
      placeholder
      title="用户详情"
      @click-left="goBack"
    />

    <van-loading v-if="loading" vertical>加载中...</van-loading>

    <template v-else-if="user">
      <!-- 用户基本信息 -->
      <van-cell-group title="基本信息">
        <van-cell :value="user.name" center title="姓名">
          <template #icon>
            <van-icon name="user-o" size="20" style="margin-right: 12px" />
          </template>
        </van-cell>
        <van-cell :value="user.email" center title="邮箱">
          <template #icon>
            <van-icon name="envelop-o" size="20" style="margin-right: 12px" />
          </template>
        </van-cell>
        <van-cell
          :value="user.password ? user.password.substring(0, 30) + '...' : ''"
          center
          title="密码哈希"
        >
          <template #icon>
            <van-icon name="lock" size="20" style="margin-right: 12px" />
          </template>
        </van-cell>
        <van-cell :value="formatDate(user.createdAt)" center title="注册时间">
          <template #icon>
            <van-icon name="clock-o" size="20" style="margin-right: 12px" />
          </template>
        </van-cell>
        <van-cell
          v-if="user.updatedAt"
          :value="formatDate(user.updatedAt)"
          center
          title="更新时间"
        >
          <template #icon>
            <van-icon name="clock-o" size="20" style="margin-right: 12px" />
          </template>
        </van-cell>
      </van-cell-group>

      <!-- 数据管理入口 -->
      <van-cell-group title="数据管理">
        <van-cell center is-link title="药物管理" @click="goToMedicines">
          <template #icon>
            <van-icon name="bag-o" size="20" style="margin-right: 12px" />
          </template>
        </van-cell>
        <van-cell center is-link title="录入记录" @click="goToRecords">
          <template #icon>
            <van-icon name="records-o" size="20" style="margin-right: 12px" />
          </template>
        </van-cell>
      </van-cell-group>
    </template>

    <van-empty v-else description="用户不存在" />
  </div>
</template>

<style lang="less" scoped>
.admin-user-detail {
  min-height: 100vh;
}

.van-loading {
  padding: 100px 0;
}

.van-cell-group {
  margin-bottom: 16px;
}
</style>
