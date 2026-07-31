<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/appStore'

const store = useAppStore()

const info = computed(() => store.project?.info)

function onNext(): void {
  if (!store.project) return
  if (!store.project.info.title.trim()) {
    store.showToast('Indica un título del proyecto')
    return
  }
  store.project.currentSectionIndex = 0
  store.goToView('questionnaire')
  void store.persistProject()
}
</script>

<template>
  <div v-if="info">
    <h1 class="view-title">Información del proyecto</h1>
    <p class="view-lead">
      Captura el contexto de la reunión. Puedes completar lo que sepas ahora y volver después.
    </p>

    <div class="two-col">
      <div class="field">
        <label class="field-label" for="title">Título del proyecto *</label>
        <input
          id="title"
          class="field-input"
          type="text"
          :value="info.title"
          placeholder="Ej.: Automatizar aprobación de órdenes de compra"
          @input="store.updateInfo('title', ($event.target as HTMLInputElement).value)"
        />
        <span class="field-example">Ejemplo: Sincronizar pagos con el banco</span>
      </div>
      <div class="field">
        <label class="field-label" for="client">Cliente (opcional)</label>
        <input
          id="client"
          class="field-input"
          type="text"
          :value="info.clientName"
          placeholder="Nombre del cliente"
          @input="store.updateInfo('clientName', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>

    <div class="two-col">
      <div class="field">
        <label class="field-label" for="consultant">Consultor (opcional)</label>
        <input
          id="consultant"
          class="field-input"
          type="text"
          :value="info.consultantName"
          placeholder="Tu nombre"
          @input="store.updateInfo('consultantName', ($event.target as HTMLInputElement).value)"
        />
      </div>
      <div class="field">
        <label class="field-label" for="meetingDate">Fecha de la reunión</label>
        <input
          id="meetingDate"
          class="field-input"
          type="date"
          :value="info.meetingDate"
          @input="store.updateInfo('meetingDate', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>

    <div class="field">
      <label class="field-label" for="shortDescription">Descripción breve de la necesidad</label>
      <textarea
        id="shortDescription"
        class="field-textarea"
        rows="2"
        :value="info.shortDescription"
        placeholder="¿Qué necesita el cliente, en una o dos frases?"
        @input="store.updateInfo('shortDescription', ($event.target as HTMLTextAreaElement).value)"
      />
      <span class="field-example">
        Ejemplo: Cuando se aprueba una orden de compra, notificar al proveedor y registrar la fecha.
      </span>
    </div>

    <div class="field">
      <label class="field-label" for="businessProblem">Problema de negocio</label>
      <textarea
        id="businessProblem"
        class="field-textarea"
        rows="2"
        :value="info.businessProblem"
        placeholder="¿Qué dolor o ineficiencia se quiere resolver?"
        @input="store.updateInfo('businessProblem', ($event.target as HTMLTextAreaElement).value)"
      />
      <span class="field-example">
        Ejemplo: Hoy el proceso es manual y genera retrasos y errores de captura.
      </span>
    </div>

    <div class="field">
      <label class="field-label" for="desiredOutcome">Resultado deseado</label>
      <textarea
        id="desiredOutcome"
        class="field-textarea"
        rows="2"
        :value="info.desiredOutcome"
        placeholder="¿Cómo se ve el éxito para el cliente?"
        @input="store.updateInfo('desiredOutcome', ($event.target as HTMLTextAreaElement).value)"
      />
      <span class="field-example">
        Ejemplo: El proveedor recibe la notificación en minutos y el estado queda actualizado.
      </span>
    </div>

    <div class="two-col">
      <div class="field">
        <label class="field-label" for="deadline">Fecha límite solicitada (opcional)</label>
        <input
          id="deadline"
          class="field-input"
          type="date"
          :value="info.deadline"
          @input="store.updateInfo('deadline', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>

    <div class="field">
      <label class="field-label" for="notes">Notas adicionales (opcional)</label>
      <textarea
        id="notes"
        class="field-textarea"
        rows="2"
        :value="info.additionalNotes"
        placeholder="Cualquier contexto extra de la reunión…"
        @input="store.updateInfo('additionalNotes', ($event.target as HTMLTextAreaElement).value)"
      />
    </div>

    <div class="row" style="margin-top: 8px">
      <button type="button" class="btn btn-ghost" @click="store.goToView('welcome')">
        Anterior
      </button>
      <button type="button" class="btn btn-primary" @click="onNext">Siguiente</button>
    </div>
  </div>
</template>
