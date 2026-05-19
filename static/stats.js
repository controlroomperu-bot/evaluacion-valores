document.addEventListener("DOMContentLoaded", async () => {
    try {
        const response = await fetch("/get_data");
        const data = await response.json();

        // Process data
        const valuesCount = {};
        const memberStats = {};

        // Orygen Colors Palette (Oranges, Blues, Grays)
        const chartColors = [
            '#F26E22', '#0B1C2E', '#34495E', '#E67E22', '#D35400',
            '#2C3E50', '#F39C12', '#1ABC9C', '#16A085'
        ];

        data.forEach(item => {
            // Count for global (1 action = 1 count for that value)
            valuesCount[item.valor] = (valuesCount[item.valor] || 0) + 1;

            // Count per member
            const cols = item.colaboradores || (item.colaborador ? [item.colaborador] : []);
            cols.forEach(member => {
                if (!memberStats[member]) {
                    memberStats[member] = {};
                }
                memberStats[member][item.valor] = (memberStats[member][item.valor] || 0) + 1;
            });
        });

        // 1. Draw Global Chart (Doughnut)
        const globalCanvas = document.getElementById('globalChart');
        if (globalCanvas && Object.keys(valuesCount).length > 0) {
            new Chart(globalCanvas.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: Object.keys(valuesCount),
                    datasets: [{
                        data: Object.values(valuesCount),
                        backgroundColor: chartColors,
                        borderWidth: 2,
                        borderColor: '#ffffff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'right' }
                    }
                }
            });
        }

        // 2. Draw Member Chart (Stacked Bar)
        const memberCanvas = document.getElementById('memberChart');
        if (memberCanvas && Object.keys(memberStats).length > 0) {
            // Extract all unique members from our full list if possible, or just the ones with stats
            // To make it look good, we use the ones that have stats, sorted.
            const members = Object.keys(memberStats).sort();
            const allValues = [...new Set(data.map(item => item.valor))];
            
            const datasets = allValues.map((valor, index) => {
                return {
                    label: valor,
                    data: members.map(member => memberStats[member][valor] || 0),
                    backgroundColor: chartColors[index % chartColors.length]
                };
            });

            new Chart(memberCanvas.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: members,
                    datasets: datasets
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: { stacked: true },
                        y: { 
                            stacked: true, 
                            beginAtZero: true, 
                            ticks: { stepSize: 1 } 
                        }
                    },
                    plugins: {
                        legend: { position: 'top' }
                    }
                }
            });
        }

    } catch (error) {
        console.error("Error cargando estadísticas:", error);
    }
});
