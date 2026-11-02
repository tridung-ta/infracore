(() => {
 'use strict';
 if(!window.ItaMotion)return;
 ItaMotion.register('#kpi-grid','overview');
 ItaMotion.register('#dash-heading','overview');
 // Live KPI/charts are rendered here after the asynchronous dashboard response.
 ItaMotion.register('#dash-output','overview');
})();
