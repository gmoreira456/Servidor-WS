<script setup>
import { ref } from 'vue';

import AppSubMenu from './AppSubMenu.vue';

const model = ref([
    {
        icon: 'pi pi-home',
        items: [
            {
                label: 'Início',
                icon: 'pi pi-fw pi-home',
                to: '/'
            },
            {
                label: 'Painel',
                icon: 'pi pi-fw pi-info-circle',
                to: '/painel'
            }
        ]
    }
]);
</script>

<template>
    <AppSubMenu :model="model" />
</template>

<style lang="scss" scoped></style>
