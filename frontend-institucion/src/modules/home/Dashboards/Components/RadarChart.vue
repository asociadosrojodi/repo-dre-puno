<template>
    <div class="radar-chart-container">
        <canvas id="radar-chart"></canvas>
    </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { Chart, RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';

Chart.register(RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);
const props = defineProps<{
       data:number[],
         labels:string[]
    }>()
onMounted(() => {
    const ctx = (document.getElementById('radar-chart') as HTMLCanvasElement).getContext('2d');
    new Chart(ctx!, {
        type: 'radar',
        data: {
            labels: props.labels.map(label => label.substring(0, 3)),
            datasets: [
                {
                    label: 'Tiempo',
                    data: props.data,
                    fill: true,
                    backgroundColor: 'rgba(153, 102, 255, 0.2)',
                    borderColor: 'rgb(153, 102, 255)',
                    pointBackgroundColor: 'rgb(153, 102, 255)',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: 'rgb(153, 102, 255)'
                }
            ]
        },
        options: {
            elements: {
                line: {
                    borderWidth: 3
                }
            },
            plugins: {
                legend: {
                    display: false // Oculta la leyenda
                },
                
            }
        }
    });
});
</script>

<style scoped>
.radar-chart-container {
    max-width: 600px;
    max-height: 400px;
}
</style>
