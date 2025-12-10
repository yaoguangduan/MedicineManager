<script lang="ts" setup>
import { Medicine, medicineAPI, recordAPI, type Record } from "@/api";
import { computed, onMounted, onActivated, ref, watch } from "vue";
import { showFailToast, showSuccessToast } from "vant";
import { useRoute } from "vue-router";
import "vant/es/toast/style";

defineOptions({
  name: "Record"
});

const route = useRoute();
const medicines = ref<Medicine[]>([]);
const recentRecords = ref<Record[]>([]); // 最近的记录
const medicineUsageCount = ref<Map<string, number>>(new Map()); // 药品使用次数统计
const showDatePicker = ref(false);
const showMedicinePicker = ref(false);
const currentMedicineIndex = ref(-1);
const tempDate = ref(["2025", "01", "01"]);

const formData = ref({
  patientName: "",
  recordDate: new Date(),
  desc: "",
  medicineList: [] as Array<{
    medicineId: string;
    medicineName: string;
    quantity: number;
  }>
});

const fetchMedicines = async () => {
  try {
    medicines.value = await medicineAPI.getList();
  } catch (error) {
    console.error("获取药品列表失败：", error);
    showFailToast("获取药品列表失败");
  }
};

// 获取最近的记录并统计药品使用频率
const fetchRecentRecords = async () => {
  try {
    recentRecords.value = await recordAPI.getRecent(100);
    
    // 统计药品使用次数
    const countMap = new Map<string, number>();
    recentRecords.value.forEach((record) => {
      if (record.medicineList && Array.isArray(record.medicineList)) {
        record.medicineList.forEach((item) => {
          const count = countMap.get(item.medicineId) || 0;
          countMap.set(item.medicineId, count + 1);
        });
      }
    });
    medicineUsageCount.value = countMap;
  } catch (error) {
    console.error("获取历史记录失败：", error);
  }
};

// 从历史记录中提取并生成下一个病人名称
const generateNextPatientName = () => {
  if (recentRecords.value.length === 0) {
    return "1";
  }

  let maxNumber = 0;
  let hasNumberPattern = false;

  recentRecords.value.forEach((record) => {
    const name = record.patientName || "";
    // 匹配开头的数字（支持纯数字或"数字+文字"格式）
    const match = name.match(/^(\d+)/);
    if (match) {
      hasNumberPattern = true;
      const num = parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  });

  if (hasNumberPattern) {
    return String(maxNumber + 1);
  } else {
    return "1";
  }
};

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const openDatePicker = () => {
  const d = formData.value.recordDate;
  const year = String(d.getFullYear());
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  tempDate.value = [year, month, day];
  showDatePicker.value = true;
};

const onConfirmDate = ({ selectedValues }: any) => {
  const [year, month, day] = selectedValues;
  formData.value.recordDate = new Date(
    parseInt(year),
    parseInt(month) - 1,
    parseInt(day)
  );
  showDatePicker.value = false;
};

const addMedicine = () => {
  if (medicines.value.length === 0) {
    showFailToast("暂无可用药品");
    return;
  }
  currentMedicineIndex.value = -1;
  showMedicinePicker.value = true;
};

const onConfirmMedicine = (value: any) => {
  const medicine = medicines.value.find(
    m => m.name === value.selectedOptions[0].text
  );
  if (medicine) {
    if (currentMedicineIndex.value >= 0) {
      formData.value.medicineList[currentMedicineIndex.value] = {
        medicineId: medicine.id,
        medicineName: medicine.name,
        quantity:
          formData.value.medicineList[currentMedicineIndex.value].quantity
      };
    } else {
      formData.value.medicineList.push({
        medicineId: medicine.id,
        medicineName: medicine.name,
        quantity: 1
      });
    }
  }
  showMedicinePicker.value = false;
};

const editMedicine = (index: number) => {
  currentMedicineIndex.value = index;
  showMedicinePicker.value = true;
};

const deleteMedicine = (index: number) => {
  formData.value.medicineList.splice(index, 1);
};

const handleSubmit = async () => {
  if (!formData.value.patientName || formData.value.patientName.trim() === "") {
    showFailToast("病人名称不能为空");
    return;
  }

  if (formData.value.medicineList.length === 0) {
    showFailToast("请至少添加一种药品");
    return;
  }

  for (const item of formData.value.medicineList) {
    if (item.quantity <= 0) {
      showFailToast("用药量必须大于0");
      return;
    }
  }

  try {
    await recordAPI.create({
      patientName: formData.value.patientName,
      recordDate: formatDate(formData.value.recordDate),
      desc: formData.value.desc,
      medicineList: formData.value.medicineList
    });
    showSuccessToast("录入成功");
    
    // 清空表单并重新初始化
    formData.value.recordDate = new Date();
    formData.value.desc = "";
    formData.value.medicineList = [];
    
    // 重新获取历史记录并生成下一个病人名称
    await fetchRecentRecords();
    formData.value.patientName = generateNextPatientName();
  } catch (error) {
    showFailToast("录入失败");
  }
};

// 可用药品列表（排除已添加的，按使用频率排序）
const availableMedicines = computed(() => {
  const available = medicines.value.filter(
    m => !formData.value.medicineList.some(item => item.medicineId === m.id)
  );

  // 按使用频率降序排序
  available.sort((a, b) => {
    const countA = medicineUsageCount.value.get(a.id) || 0;
    const countB = medicineUsageCount.value.get(b.id) || 0;
    return countB - countA; // 降序：使用次数多的在前
  });

  return available.map(m => {
    const count = medicineUsageCount.value.get(m.id) || 0;
    const label = m.name;
    return { text: label, value: m.id };
  });
});

// 初始化数据（获取药品列表、历史记录并设置默认病人名称）
const initData = async () => {
  await Promise.all([fetchMedicines(), fetchRecentRecords()]);
  
  // 自动填充病人名称
  if (!formData.value.patientName) {
    formData.value.patientName = generateNextPatientName();
  }
};

onMounted(() => {
  initData();
});

// 页面激活时刷新数据（keep-alive 缓存的页面）
onActivated(() => {
  initData();
});

// 监听路由变化，确保返回此页面时刷新数据
watch(() => route.name, (newName) => {
  if (newName === "Record") {
    initData();
  }
});
</script>

<template>
  <van-form style="padding-top: 16px" @submit="handleSubmit">
    <van-cell-group>
      <van-field
        v-model="formData.patientName"
        autocomplete="off"
        label="病人名称"
        placeholder="请输入病人名称"
        required
      />
      <van-field
        :model-value="formatDate(formData.recordDate)"
        autocomplete="off"
        label="录入时间"
        placeholder="选择日期"
        readonly
        required
        @click="openDatePicker"
      />
      <van-field
        v-model="formData.desc"
        autocomplete="off"
        label="备注信息"
        placeholder="请输入备注信息（可选）"
        rows="2"
        type="textarea"
      />
    </van-cell-group>

    <van-cell-group>
      <van-cell title="用药清单" />
      <van-cell
        v-for="(item, index) in formData.medicineList"
        :key="index"
        :title="item.medicineName"
      >
        <template #value>
          <van-stepper v-model="item.quantity" min="1" />
        </template>
        <template #right-icon>
          <van-icon
            name="delete-o"
            size="24"
            style="
              margin-left: 12px;
              display: flex;
              align-items: center;
              background: none;
            "
            @click="deleteMedicine(index)"
          />
        </template>
      </van-cell>
      <van-button block icon="plus" style="border: none" @click="addMedicine">
        添加药品
      </van-button>
    </van-cell-group>

    <div style="margin: 16px">
      <van-button block native-type="submit" round type="primary">
        提交记录
      </van-button>
    </div>
  </van-form>

  <van-popup
    v-model:show="showDatePicker"
    :style="{ height: '40%' }"
    position="bottom"
  >
    <van-date-picker
      v-model="tempDate"
      title="选择日期"
      @cancel="showDatePicker = false"
      @confirm="onConfirmDate"
    />
  </van-popup>

  <van-popup
    v-model:show="showMedicinePicker"
    :style="{ height: '40%' }"
    position="bottom"
  >
    <van-picker
      :columns="availableMedicines"
      title="选择药品"
      @cancel="showMedicinePicker = false"
      @confirm="onConfirmMedicine"
    />
  </van-popup>
</template>
