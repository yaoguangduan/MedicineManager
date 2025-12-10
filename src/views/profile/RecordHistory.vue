<script lang="ts" setup>
import { useRouter } from "vue-router";
import { type Record, recordAPI } from "@/api";
import { onActivated, onMounted, ref } from "vue";
import { showConfirmDialog, showFailToast, showSuccessToast } from "vant";
import "vant/es/toast/style";
import "vant/es/dialog/style";

const router = useRouter();
const records = ref<Record[]>([]);
const loading = ref(false);

const onClickLeft = () => {
  router.back();
};

const fetchRecords = async () => {
  loading.value = true;
  try {
    const list = await recordAPI.getList();
    // 按创建时间倒序排列（最新的在前面）
    records.value = list.sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  } catch (error) {
    showFailToast("获取记录失败");
  } finally {
    loading.value = false;
  }
};

const handleEdit = (record: Record) => {
  router.push({
    path: "/record/edit",
    query: { id: record.id }
  });
};

const handleDelete = async (record: Record) => {
  try {
    await showConfirmDialog({
      title: "确认删除",
      message: `确定要删除${record.patientName}的用药记录吗？`
    });
    await recordAPI.delete(record.id);
    showSuccessToast("删除成功");
    await fetchRecords();
  } catch (error) {
    // 用户取消或删除失败
  }
};

onMounted(() => {
  fetchRecords();
});

onActivated(() => {
  // 每次页面激活时刷新数据
  fetchRecords();
});
</script>

<template>
  <van-nav-bar
    left-arrow
    left-text="返回"
    title="录入记录"
    @click-left="onClickLeft"
  />

  <van-pull-refresh v-model="loading" @refresh="fetchRecords">
    <van-list>
      <van-swipe-cell v-for="record in records" :key="record.id">
        <van-cell @click="handleEdit(record)">
          <template #title>
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <span style="font-weight: bold">{{ record.patientName }}</span>
              <span style="font-size: 12px; color: #999">{{
                record.recordDate
              }}</span>
            </div>
            <div
              v-if="record.desc"
              style="font-size: 12px; color: #666; margin-top: 4px"
            >
              备注：{{ record.desc }}
            </div>
          </template>
          <template #label>
            <div style="margin-top: 12px">
              <van-tag
                v-for="(item, index) in record.medicineList"
                :key="index"
                plain
                style="margin-right: 4px; margin-bottom: 4px"
                type="primary"
              >
                {{ item.medicineName }} × {{ item.quantity }}
              </van-tag>
            </div>
          </template>
        </van-cell>
        <template #right>
          <van-button
            square
            style="height: 100%"
            text="删除"
            type="danger"
            @click="handleDelete(record)"
          />
        </template>
      </van-swipe-cell>
      <van-empty
        v-if="!loading && records.length === 0"
        description="暂无用药记录"
      />
    </van-list>
  </van-pull-refresh>
</template>

<style scoped></style>
