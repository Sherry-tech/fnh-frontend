<template>
  <div class="grid gap-6">
    <CandidateDashboardProfile :isEditable="true"/>
    <CandidateDashboardSkills :isEditable="true"/>
    <CandidateDashboardExperience :isEditable="true"/>
    <CandidateDashboardEducation :isEditable="true"/>
    <CandidateDashboardLanguages :isEditable="true"/>
    <CandidateDashboardCertificates :isEditable="true"/>
  </div>
</template>

<script setup lang="ts"></script>
