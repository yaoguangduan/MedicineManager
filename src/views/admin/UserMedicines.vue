<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getUserMedicines, type Medicine } from "@/api/admin";
import { showFailToast } from "vant";
import "vant/es/toast/style";

defineOptions({
  name: "AdminUserMedicines"
});

const router = useRouter();
const route = useRoute();
const medicines = ref<Medicine[]>([]);
const loading = ref(false);

const userId = route.params.userId as string;

const fetchMedicines = async () => {
  loading.value = true;
  try {
    medicines.value = await getUserMedicines(userId);
  } catch (error) {
    console.error("获取用户药物列表失败:", error);
    showFailToast("获取用户药物列表失败");
  } finally {
    loading.value = false;
  }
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
  fetchMedicines();
});
</script>

<template>
  <div class="admin-user-medicines">
    <van-nav-bar
      fixed
      left-arrow
      placeholder
      title="用户药物列表"
      @click-left="goBack"
    />

    <van-pull-refresh v-model="loading" @refresh="fetchMedicines">
      <van-list>
        <van-cell
          v-for="medicine in medicines"
          :key="medicine.id"
          :title="medicine.name"
          center
        >
          <template #icon>
            <van-icon name="bag-o" size="20" style="margin-right: 12px" />
          </template>
          <template #label>
            <div>{{ medicine.desc }}</div>
            <div style="margin-top: 4px; color: #969799; font-size: 12px">
              创建时间: {{ formatDate(medicine.createdAt) }}
            </div>
          </template>
          <template #value>
            <div style="color: #ee0a24; font-weight: bold">
              ¥{{ medicine.price }}
            </div>
          </template>
        </van-cell>
      </van-list>

      <van-empty
        v-if="!loading && medicines.length === 0"
        description="该用户暂无药物"
      />
    </van-pull-refresh>
  </div>
</template>

<style lang="less" scoped>
.admin-user-medicines {
  min-height: 100vh;
}
</style>
