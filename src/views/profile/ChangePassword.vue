<script lang="ts" setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/store/modules/user";
import { showFailToast } from "vant";
import "vant/es/toast/style";

const router = useRouter();
const userStore = useUserStore();

const formData = ref({
  oldPassword: "",
  newPassword: "",
  confirmPassword: ""
});

const onClickLeft = () => {
  router.back();
};

const onSubmit = async () => {
  // 验证
  if (!formData.value.oldPassword) {
    showFailToast("请输入旧密码");
    return;
  }

  if (!formData.value.newPassword) {
    showFailToast("请输入新密码");
    return;
  }

  if (!formData.value.confirmPassword) {
    showFailToast("请确认新密码");
    return;
  }

  if (formData.value.newPassword !== formData.value.confirmPassword) {
    showFailToast("两次密码输入不一致");
    return;
  }

  // 修改密码
  const success = await userStore.updatePassword(
    formData.value.oldPassword,
    formData.value.newPassword
  );

  if (success) {
    // 清空表单
    formData.value = {
      oldPassword: "",
      newPassword: "",
      confirmPassword: ""
    };
    router.back();
  }
};
</script>

<template>
  <div class="change-password-page">
    <van-nav-bar
      left-arrow
      left-text="返回"
      title="修改密码"
      @click-left="onClickLeft"
    />

    <van-form @submit="onSubmit">
      <van-cell-group inset style="margin-top: 16px">
        <van-field
          v-model="formData.oldPassword"
          :rules="[{ required: true, message: '请输入旧密码' }]"
          autocomplete="off"
          label="旧密码"
          name="oldPassword"
          placeholder="请输入旧密码"
          type="password"
        />
        <van-field
          v-model="formData.newPassword"
          :rules="[{ required: true, message: '请输入新密码' }]"
          autocomplete="off"
          label="新密码"
          name="newPassword"
          placeholder="请输入新密码"
          type="password"
        />
        <van-field
          v-model="formData.confirmPassword"
          :rules="[{ required: true, message: '请再次输入新密码' }]"
          autocomplete="off"
          label="确认密码"
          name="confirmPassword"
          placeholder="再次输入新密码"
          type="password"
        />
      </van-cell-group>

      <div style="margin: 24px 16px">
        <van-button block native-type="submit" round type="primary">
          确认修改
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<style lang="less" scoped>
.change-password-page {
  min-height: 100vh;
}
</style>
