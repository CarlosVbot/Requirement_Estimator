<script setup lang="ts">
import { useAppStore } from '@/stores/appStore'
import KofiButton from '@/components/common/KofiButton.vue'

const store = useAppStore()
</script>

<template>
  <div>
    <h1 class="view-title">Acerca de SuiteScope</h1>
    <p class="view-lead">
      SuiteScope — NetSuite Requirement &amp; Effort Estimator
    </p>

    <div class="panel">
      <h2 class="panel-title">Qué es</h2>
      <p style="margin: 0">
        Una extensión de Chrome que ayuda a consultores funcionales junior de NetSuite a capturar
        mejores requerimientos durante reuniones de discovery y a generar un prerequerimiento
        estimable, con riesgos, supuestos e información pendiente.
      </p>
    </div>

    <div class="panel">
      <h2 class="panel-title">Cómo funciona</h2>
      <ul style="margin: 0; padding-left: 18px">
        <li>Respondes preguntas funcionales sencillas (sin jerga de SuiteScript).</li>
        <li>Un motor de reglas traduce tus respuestas en complejidad, riesgos y esfuerzo.</li>
        <li>Obtienes un rango preliminar de horas (optimista / más probable / pesimista).</li>
        <li>Descargas un TXT de prerequerimiento en español para validar con un desarrollador.</li>
      </ul>
    </div>

    <div class="panel">
      <h2 class="panel-title">Privacidad</h2>
      <p style="margin: 0">
        Tus requerimientos y configuraciones se almacenan únicamente en este navegador. SuiteScope
        no envía información a servidores externos. No hay analítica, seguimiento ni código remoto
        ejecutable. Solo se solicita el permiso <code>storage</code>.
      </p>
    </div>

    <div class="panel">
      <h2 class="panel-title">Aviso importante</h2>
      <p class="disclaimer" style="margin: 0">
        SuiteScope genera estimaciones preliminares. Los resultados deben ser revisados por un
        desarrollador antes de comprometer fechas o costos. El documento generado es un
        prerequerimiento, no un diseño técnico final.
      </p>
    </div>

    <div class="panel">
      <h2 class="panel-title">Soporte</h2>
      <p class="muted" style="margin-top: 0">
        Si SuiteScope te resulta útil, puedes invitar un café. La extensión funciona por completo
        sin donar.
      </p>
      <KofiButton />
      <p class="muted-sm" style="margin-top: 8px">
        El botón abre
        <span>https://ko-fi.com/E6W7243KBT</span>
        en una pestaña nueva solo cuando haces clic. No se carga el widget remoto de Ko-fi (CSP de
        Manifest V3).
      </p>
    </div>

    <div class="panel">
      <h2 class="panel-title">Versión</h2>
      <p style="margin: 0">1.0.0 · Manifest V3 · Vue 3 + TypeScript</p>
    </div>

    <button type="button" class="btn btn-secondary" @click="store.goToView('welcome')">
      Volver al inicio
    </button>
  </div>
</template>
