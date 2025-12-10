<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getUserRecords, type Record } from "@/api/admin";
import { showFailToast } from "vant";
import "vant/es/toast/style";

defineOptions({
  name: "AdminUserRecords"
});

const router = useRouter();
const route = useRoute();
const records = ref<Record[]>([]);
const loading = ref(false);

const userId = route.params.userId as string;

const fetchRecords = async () => {
  loading.value = true;
  try {
    records.value = await getUserRecords(userId);
  } catch (error) {
    console.error("获取用户录入记录失败:", error);
    showFailToast("获取用户录入记录失败");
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
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
};

const formatDateTime = (dateStr: string) => {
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
  fetchRecords();
});
</script>

<template>
  <div class="admin-user-records">
    <van-nav-bar
      fixed
      left-arrow
      placeholder
      title="用户录入记录"
      @click-left="goBack"
    />

    <van-pull-refresh v-model="loading" @refresh="fetchRecords">
      <van-list>
        <van-card
          v-for="record in records"
          :key="record.id"
          :desc="record.desc"
          :title="record.patientName"
          style="margin-bottom: 8px; background: white"
        >
          <template #tags>
            <van-tag style="margin-top: 8px" type="primary">
              {{ formatDate(record.recordDate) }}
            </van-tag>
          </template>
          <template #footer>
            <div style="padding: 12px 0; border-top: 1px solid #ebedf0">
              <div
                style="font-weight: bold; margin-bottom: 8px; color: #323233"
              >
                用药清单：
              </div>
              <div
                v-for="(med, index) in record.medicineList"
                :key="index"
                style="
                  display: flex;
                  justify-content: space-between;
                  padding: 4px 0;
                  color: #646566;
                "
              >
                <span>{{ med.medicineName }}</span>
                <span>× {{ med.quantity }}</span>
              </div>
              <div style="margin-top: 8px; font-size: 12px; color: #969799">
                创建时间: {{ formatDateTime(record.createdAt) }}
              </div>
            </div>
          </template>
        </van-card>
      </van-list>

      <van-empty
        v-if="!loading && records.length === 0"
        description="该用户暂无录入记录"
      />
    </van-pull-refresh>
  </div>
</template>

<style lang="less" scoped>
.admin-user-records {
  min-height: 100vh;
  padding-bottom: 16px;
}

.van-card {
  margin: 0 12px 8px;
  border-radius: 8px;
  overflow: hidden;
}
</style>
