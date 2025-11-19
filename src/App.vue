<!-- src/App.vue -->
<script setup lang="ts">
// 日本語コメントのみ：ロジックなし
</script>

<template>
  <!-- ナビゲーション -->
  <BNavbar toggleable="lg" type="dark" variant="info" class="gh-navbar">
    <BNavbarBrand to="/">Guesthouse</BNavbarBrand>
    <BNavbarToggle target="nav-collapse" />
    <BCollapse id="nav-collapse" is-nav>
      <BNavbarNav>
        <BNavItem to="/">Home</BNavItem>
        <BNavItem to="/reserve">Reserve</BNavItem>
        <BNavItem to="/contact">Contact</BNavItem>
      </BNavbarNav>
    </BCollapse>
  </BNavbar>

  <!-- コンテンツ領域（トランジション無し） -->
  <main class="main-content">
    <RouterView />
  </main>
</template>

<style>
/* スタイルはそのまま。余計な '_' は削除 */
.b-navbar {
  color: aquamarine;
}

.nav-brand a {
  font-size: 1.5rem;
  font-weight: bold;
  text-decoration: none;
  color: rgb(43, 43, 43);
}
.nav-links {
  display: flex;
  gap: 1rem;
}
.nav-links a {
  text-decoration: none;
  color: white;
  padding: 0.5rem 0.75rem;
  border-radius: 4px;
  transition: background-color 0.2s;
}
.nav-links a:hover,
.nav-links a.router-link-active {
  background-color: #d3e3f2;
}

.main-content {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}
</style>
