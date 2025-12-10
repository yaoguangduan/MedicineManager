<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/store/modules/user";
import { showFailToast } from "vant";
import "vant/es/toast/style";

const router = useRouter();
const userStore = useUserStore();

const formData = ref({
  name: "",
  email: ""
});

const onClickLeft = () => {
  router.back();
};

const onSubmit = async () => {
  // 验证
  if (!formData.value.name || !formData.value.name.trim()) {
    showFailToast("名称不能为空");
    return;
  }

  if (!formData.value.email || !formData.value.email.trim()) {
    showFailToast("邮箱不能为空");
    return;
  }

  // 验证邮箱格式
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(formData.value.email)) {
    showFailToast("邮箱格式不正确");
    return;
  }

  // 更新
  const success = await userStore.updateProfile({
    name: formData.value.name,
    email: formData.value.email
  });

  if (success) {
    router.back();
  }
};

onMounted(() => {
  // 加载当前用户信息
  if (userStore.user) {
    formData.value = {
      name: userStore.user.name,
      email: userStore.user.email
    };
  }
});
</script>

<template>
  <div class="profile-page">
    <van-nav-bar
      left-arrow
      left-text="返回"
      title="个人信息"
      @click-left="onClickLeft"
    />

    <van-form @submit="onSubmit">
      <van-cell-group inset style="margin-top: 16px">
        <van-field
          v-model="formData.name"
          :rules="[{ required: true, message: '请输入名称' }]"
          autocomplete="off"
          label="名称"
          name="name"
          placeholder="请输入名称"
        />
        <van-field
          v-model="formData.email"
          :rules="[
            { required: true, message: '请输入邮箱' },
            { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '邮箱格式不正确' }
          ]"
          autocomplete="off"
          label="邮箱"
          name="email"
          placeholder="请输入邮箱"
          type="email"
        />
      </van-cell-group>

      <div style="margin: 24px 16px">
        <van-button block native-type="submit" round type="primary">
          保存
        </van-button>
      </div>
    </van-form>

    <van-cell-group inset>
      <van-cell
        center
        is-link
        title="修改密码"
        @click="router.push({ name: 'ChangePassword' })"
      >
        <template #icon>
          <van-icon name="lock" size="20" style="margin-right: 12px" />
        </template>
      </van-cell>
    </van-cell-group>
  </div>
</template>

<style lang="less" scoped>
.profile-page {
  min-height: 100vh;
}
</style>
