<script lang="ts" setup>
import { Medicine, medicineAPI, type Record, recordAPI } from "@/api";
import { computed, onActivated, onMounted, ref } from "vue";
import { showFailToast, showSuccessToast } from "vant";
import "vant/es/toast/style";

defineOptions({
  name: "Statistics"
});

const medicines = ref<Medicine[]>([]);
const records = ref<Record[]>([]);
const selectedMedicineIds = ref<string[]>([]);
const showCalendar = ref(false);

// 获取本月第一天和最后一天
const getThisMonthRange = () => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return [firstDay, lastDay] as [Date, Date];
};

const dateRange = ref<[Date, Date]>(getThisMonthRange());

interface StatResult {
  medicineId: string;
  medicineName: string;
  totalQuantity: number;
  totalPrice: number;
  unitPrice: number;
}

const statResults = ref<StatResult[]>([]);

const fetchMedicines = async () => {
  try {
    medicines.value = await medicineAPI.getList();
  } catch (error) {
    showFailToast("获取药品列表失败");
  }
};

const fetchRecords = async () => {
  try {
    records.value = await recordAPI.getList();
  } catch (error) {
    showFailToast("获取记录失败");
  }
};

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const dateRangeText = computed(() => {
  return `${formatDate(dateRange.value[0])} 至 ${formatDate(dateRange.value[1])}`;
});

const onConfirmCalendar = (values: Date[]) => {
  if (values.length === 2) {
    dateRange.value = [values[0], values[1]];
  }
  showCalendar.value = false;
};

const handleStatistics = () => {
  if (selectedMedicineIds.value.length === 0) {
    showFailToast("请至少选择一种药品");
    return;
  }

  // 过滤日期范围内的记录
  const startDateStr = formatDate(dateRange.value[0]);
  const endDateStr = formatDate(dateRange.value[1]);

  const filteredRecords = records.value.filter(record => {
    return record.recordDate >= startDateStr && record.recordDate <= endDateStr;
  });

  // 统计每个药品的用量
  const statMap = new Map<string, { quantity: number; name: string }>();

  filteredRecords.forEach(record => {
    record.medicineList.forEach(item => {
      if (selectedMedicineIds.value.includes(item.medicineId)) {
        const existing = statMap.get(item.medicineId);
        if (existing) {
          existing.quantity += item.quantity;
        } else {
          statMap.set(item.medicineId, {
            quantity: item.quantity,
            name: item.medicineName
          });
        }
      }
    });
  });

  // 计算总价格
  const results: StatResult[] = [];
  statMap.forEach((value, medicineId) => {
    const medicine = medicines.value.find(m => m.id === medicineId);
    if (medicine) {
      const unitPrice = Number(medicine.price) || 0;
      results.push({
        medicineId,
        medicineName: value.name,
        totalQuantity: value.quantity,
        unitPrice: unitPrice,
        totalPrice: value.quantity * unitPrice
      });
    }
  });

  statResults.value = results.sort((a, b) => b.totalPrice - a.totalPrice);

  if (results.length > 0) {
    showSuccessToast("统计完成");
  } else {
    showFailToast("所选日期范围内没有相关数据");
  }
};

const totalAmount = computed(() => {
  return statResults.value.reduce((sum, item) => sum + item.totalPrice, 0);
});

const toggleSelectAll = () => {
  if (selectedMedicineIds.value.length === medicines.value.length) {
    // 全部选中了，则取消全选
    selectedMedicineIds.value = [];
  } else {
    // 未全部选中，则全选
    selectedMedicineIds.value = medicines.value.map(m => m.id);
  }
};

const isAllSelected = computed(() => {
  return (
    medicines.value.length > 0 &&
    selectedMedicineIds.value.length === medicines.value.length
  );
});

onMounted(() => {
  fetchMedicines();
  fetchRecords();
});

onActivated(() => {
  // 每次页面激活时刷新药品列表和记录
  fetchMedicines();
  fetchRecords();
});
</script>

<template>
  <div style="padding-top: 16px; padding-bottom: 60px">
    <van-cell-group>
      <van-cell is-link title="时间范围" @click="showCalendar = true">
        <template #value>
          <span style="font-size: 13px">{{ dateRangeText }}</span>
        </template>
      </van-cell>
    </van-cell-group>

    <van-cell-group>
      <van-cell title="选择药品">
        <template #right-icon>
          <span
            style="color: #1989fa; font-size: 14px; cursor: pointer"
            @click="toggleSelectAll"
          >
            {{ isAllSelected ? "取消全选" : "全选" }}
          </span>
        </template>
      </van-cell>
      <van-cell>
        <van-checkbox-group v-model="selectedMedicineIds">
          <div style="display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 0">
            <van-checkbox
              v-for="medicine in medicines"
              :key="medicine.id"
              :name="medicine.id"
              shape="square"
              style="font-size: 13px"
            >
              {{ medicine.name }} ¥{{ medicine.price }}
            </van-checkbox>
          </div>
        </van-checkbox-group>
      </van-cell>
    </van-cell-group>

    <div style="margin: 16px">
      <van-button block type="primary" @click="handleStatistics"
        >开始统计
      </van-button>
    </div>

    <van-cell-group v-if="statResults.length > 0">
      <van-cell title="统计结果" />
      <van-cell v-for="item in statResults" :key="item.medicineId">
        <template #title>
          <div style="font-weight: bold">{{ item.medicineName }}</div>
          <div style="font-size: 12px; color: #999; margin-top: 4px">
            单价: ¥{{ item.unitPrice.toFixed(2) }} × 数量:
            {{ item.totalQuantity }}
          </div>
        </template>
        <template #value>
          <span style="color: #ee0a24; font-weight: bold; font-size: 16px">
            ¥{{ item.totalPrice.toFixed(2) }}
          </span>
        </template>
      </van-cell>
      <van-cell title="总计">
        <template #value>
          <span style="color: #ee0a24; font-weight: bold; font-size: 18px">
            ¥{{ totalAmount.toFixed(2) }}
          </span>
        </template>
      </van-cell>
    </van-cell-group>

    <van-calendar
      v-model:show="showCalendar"
      :max-date="new Date(2030, 11, 31)"
      :min-date="new Date(2020, 0, 1)"
      allow-same-day
      show-confirm
      type="range"
      @confirm="onConfirmCalendar"
    />
  </div>
</template>
