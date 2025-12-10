<script lang="ts" setup>
import { useRouter } from "vue-router";
import { Medicine, medicineAPI } from "@/api";
import { onMounted, ref } from "vue";
import { showConfirmDialog, showFailToast, showSuccessToast } from "vant";
import "vant/es/toast/style";
import "vant/es/dialog/style";

const router = useRouter();
const medicines = ref<Medicine[]>([]);
const showDialog = ref(false);
const isEdit = ref(false);
const formData = ref({
  id: "",
  name: "",
  price: 1,
  desc: ""
});

const onClickLeft = () => {
  router.back();
};

const fetchMedicines = async () => {
  try {
    medicines.value = await medicineAPI.getList();
  } catch (error) {
    showFailToast("获取数据失败");
  }
};

const handleEdit = (medicine: Medicine) => {
  isEdit.value = true;
  formData.value = {
    id: medicine.id,
    name: medicine.name,
    price: medicine.price,
    desc: medicine.desc || ""
  };
  showDialog.value = true;
};

const handleCreate = () => {
  isEdit.value = false;
  formData.value = {
    id: "",
    name: "",
    price: 1,
    desc: ""
  };
  showDialog.value = true;
};

const handleSubmit = async () => {
  // 表单校验
  if (!formData.value.name || formData.value.name.trim() === "") {
    showFailToast("药品名称不能为空");
    return;
  }

  // 转换价格为数字并验证
  const price = Number(formData.value.price);
  if (!price || price <= 0) {
    showFailToast("价格必须大于0");
    return;
  }

  try {
    if (isEdit.value) {
      await medicineAPI.update({
        ...formData.value,
        price: price
      });
      showSuccessToast("修改成功");
    } else {
      await medicineAPI.create({
        name: formData.value.name,
        price: price,
        desc: formData.value.desc
      });
      showSuccessToast("创建成功");
    }
    showDialog.value = false;
    await fetchMedicines();
  } catch (error) {
    showFailToast("操作失败");
  }
};

const handleDelete = async (medicine: Medicine) => {
  try {
    await showConfirmDialog({
      title: "确认删除",
      message: `确定要删除药品"${medicine.name}"吗？`
    });
    await medicineAPI.delete(medicine.id);
    showSuccessToast("删除成功");
    await fetchMedicines();
  } catch (error) {
    // 用户取消或删除失败
  }
};

onMounted(() => {
  fetchMedicines();
});
</script>

<template>
  <van-nav-bar left-arrow left-text="返回" @click-left="onClickLeft">
    <template #title>
      <div style="display: flex; align-items: center; gap: 6px">
        <van-icon name="medicine-chest-o" size="18" />
        <span>药品管理</span>
      </div>
    </template>
  </van-nav-bar>

  <van-cell-group>
    <van-cell v-for="medicine in medicines" :key="medicine.id">
      <template #title>
        <span>{{ medicine.name }}</span>
        <van-tag style="margin-left: 8px" type="primary"
          >¥{{ medicine.price }}</van-tag
        >
      </template>
      <template #label>
        <span style="font-size: 12px">{{ medicine.desc }}</span>
      </template>
      <template #right-icon>
        <div
          style="
            display: flex;
            align-items: center;
            gap: 12px;
            margin-left: 16px;
          "
        >
          <van-icon
            color="#1989fa"
            name="edit"
            size="20"
            @click="handleEdit(medicine)"
          />
          <van-icon
            color="#ee0a24"
            name="delete-o"
            size="20"
            @click="handleDelete(medicine)"
          />
        </div>
      </template>
    </van-cell>
  </van-cell-group>

  <van-button
    block
    icon="plus"
    style="border: none; color: #1989fa"
    @click="handleCreate"
  >
  </van-button>

  <van-dialog
    v-model:show="showDialog"
    :title="isEdit ? '编辑药品' : '添加药品'"
    show-cancel-button
    @confirm="handleSubmit"
  >
    <van-form>
      <van-cell-group inset>
        <van-field
          v-model="formData.name"
          autocomplete="off"
          label="药品名称"
          placeholder="请输入药品名称"
          required
        />
        <van-field
          v-model="formData.price"
          :formatter="value => value.replace(/^0+(?=\d)/, '')"
          autocomplete="off"
          label="价格"
          placeholder="请输入价格"
          required
          type="number"
        />
        <van-field
          v-model="formData.desc"
          autocomplete="off"
          label="备注"
          placeholder="请输入备注"
        />
      </van-cell-group>
    </van-form>
  </van-dialog>
</template>

<style scoped></style>
