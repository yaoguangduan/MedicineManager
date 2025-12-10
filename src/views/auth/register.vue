<template>
  <div class="register-page">
    <div class="register-container">
      <h2 class="page-title">注册</h2>

      <van-form @submit="onSubmit">
        <van-cell-group inset>
          <van-field
            v-model="formData.name"
            :rules="[{ required: true, message: '请输入名称' }]"
            label="名称"
            name="name"
            placeholder="请输入您的名称"
          />
          <van-field
            v-model="formData.email"
            :rules="[
              { required: true, message: '请输入邮箱' },
              { validator: validateEmail, message: '邮箱格式不正确' }
            ]"
            label="邮箱"
            name="email"
            placeholder="请输入邮箱"
            type="email"
          />
          <van-field
            v-model="formData.password"
            :rules="[{ required: true, message: '请输入密码' }]"
            label="密码"
            name="password"
            placeholder="请输入密码"
            type="password"
          />
          <van-field
            v-model="formData.confirmPassword"
            :rules="[
              { required: true, message: '请再次输入密码' },
              { validator: validateConfirmPassword, message: '两次密码不一致' }
            ]"
            label="确认密码"
            name="confirmPassword"
            placeholder="再次输入密码"
            type="password"
          />
        </van-cell-group>

        <div class="button-group">
          <van-button
            :loading="loading"
            block
            native-type="submit"
            round
            type="primary"
          >
            注册
          </van-button>
          <van-button
            :disabled="loading"
            block
            plain
            round
            type="primary"
            @click="goToLogin"
          >
            已有账号？去登录
          </van-button>
        </div>
      </van-form>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/store/modules/user";

const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);
const formData = reactive({
  email: "",
  password: "",
  confirmPassword: "",
  name: ""
});

const validateEmail = (value: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
};

const validatePassword = (value: string) => {
  return value.length > 0;
};

const validateConfirmPassword = (value: string) => {
  return value === formData.password;
};

const onSubmit = async () => {
  loading.value = true;
  try {
    const success = await userStore.register(
      formData.email,
      formData.password,
      formData.name
    );
    if (success) {
      router.push({ name: "Record" });
    }
  } finally {
    loading.value = false;
  }
};

const goToLogin = () => {
  router.push({ name: "Login" });
};
</script>

<style lang="less" scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.register-container {
  width: 100%;
  max-width: 400px;
  background: white;
  border-radius: 20px;
  padding: 40px 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.page-title {
  text-align: center;
  font-size: 24px;
  font-weight: 500;
  color: #323233;
  margin: 0 0 32px 0;
}

.button-group {
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
