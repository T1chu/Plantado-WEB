/* Configuración de Firebase para Plantado | Café y Plantas.
   Estos valores identifican el proyecto (son públicos, como en cualquier app
   web con Firebase). La seguridad real está en las reglas de Firestore
   (solo lectura pública, escritura solo con sesión iniciada) y en
   Firebase Authentication (login del panel admin). */

const firebaseConfig = {
  apiKey: "AIzaSyDHgSyOQ55ohhcxhxFn-qcN2UBUOw_UyWw",
  authDomain: "plantado-cafe.firebaseapp.com",
  projectId: "plantado-cafe",
  storageBucket: "plantado-cafe.firebasestorage.app",
  messagingSenderId: "19291296578",
  appId: "1:19291296578:web:55b619fc22ca4970a4aedb",
  measurementId: "G-Q3STJY65XZ"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
