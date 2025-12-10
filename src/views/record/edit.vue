<script lang="ts" setup>
import { Medicine, medicineAPI, recordAPI } from "@/api";
import { onMounted, ref } from "vue";
import { showFailToast, showSuccessToast } from "vant";
import { useRoute, useRouter } from "vue-router";
import "vant/es/toast/style";

const route = useRoute();
const router = useRouter();

const recordId = ref<string>("");
const medicines = ref<Medicine[]>([]);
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
    showFailToast("获取药品列表失败");
  }
};

const fetchRecordById = async (id: string) => {
  try {
    const record = await recordAPI.getById(id);
    formData.value.patientName = record.patientName;
    // 修复日期解析
    const dateStr = record.recordDate;
    const [year, month, day] = dateStr.split("-").map(Number);
    formData.value.recordDate = new Date(year, month - 1, day);
    formData.value.desc = record.desc || "";
    formData.value.medicineList = [...record.medicineList];
  } catch (error) {
    showFailToast("获取记录失败");
  }
};

const formatDate = (date: any) => {
  if (!date) return "";

  let d: Date;
  if (typeof date === "string") {
    // 如果已经是 YYYY-MM-DD 格式，直接返回
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return date;
    }
    d = new Date(date);
  } else if (date instanceof Date) {
    d = date;
  } else {
    return "";
  }

  if (isNaN(d.getTime())) return "";

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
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
    await recordAPI.update({
      id: recordId.value,
      patientName: formData.value.patientName,
      recordDate: formatDate(formData.value.recordDate),
      desc: formData.value.desc,
      medicineList: formData.value.medicineList
    });
    showSuccessToast("修改成功");
    router.back();
  } catch (error) {
    showFailToast("修改失败");
  }
};

onMounted(async () => {
  await fetchMedicines();

  const id = route.query.id as string;
  if (id) {
    recordId.value = id;
    await fetchRecordById(id);
  } else {
    showFailToast("缺少记录ID");
    router.back();
  }
});
</script>

<template>
  <van-nav-bar
    left-arrow
    left-text="返回"
    title="编辑记录"
    @click-left="router.back()"
  />

  <van-form @submit="handleSubmit">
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

    <van-cell-group style="margin-top: 12px">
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
        保存修改
      </van-button>
    </div>
  </van-form>

  <van-popup v-model:show="showDatePicker" position="bottom">
    <van-date-picker
      v-model="tempDate"
      @cancel="showDatePicker = false"
      @confirm="onConfirmDate"
    />
  </van-popup>

  <van-popup v-model:show="showMedicinePicker" position="bottom">
    <van-picker
      :columns="
        medicines
          .filter(
            m => !formData.medicineList.some(item => item.medicineId === m.id)
          )
          .map(m => ({ text: m.name, value: m.id }))
      "
      @cancel="showMedicinePicker = false"
      @confirm="onConfirmMedicine"
    />
  </van-popup>
</template>

<style scoped></style>
