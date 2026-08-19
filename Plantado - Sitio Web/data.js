/* Fuente única de precios y productos del menú de Plantado.
   Este archivo lo lee index.html (para mostrar la carta) y admin.html
   (para poder editarlo desde el panel administrativo). */

window.MENU_DATA = {
  tabs: [
    {
      id: "calientes",
      label: "Café caliente",
      groups: [
        {
          title: "Café solo",
          wide: false,
          items: [
            { name: "Espresso", desc: "", prices: [{ label: "", value: 3500 }] },
            { name: "Espresso largo", desc: "", prices: [{ label: "", value: 3700 }] },
            { name: "Doble espresso", desc: "", prices: [{ label: "", value: 4000 }] },
            { name: "Americano", desc: "", prices: [{ label: "Med", value: 4000 }, { label: "Gr", value: 4500 }] }
          ]
        },
        {
          title: "Té",
          wide: false,
          items: [
            { name: "Té negro", desc: "", prices: [{ label: "", value: 2500 }] },
            { name: "Té de vainilla", desc: "Té negro, vainilla, canela y miel", prices: [{ label: "", value: 2500 }] },
            { name: "Té verde", desc: "", prices: [{ label: "", value: 2500 }] },
            { name: "Té de berries", desc: "Arándano rojo, rosa mosqueta, hibiscus y frutilla", prices: [{ label: "", value: 2500 }] }
          ]
        },
        {
          title: "Café con leche",
          wide: true,
          items: [
            { name: "Latte", desc: "", prices: [{ label: "Med", value: 4700 }, { label: "Gr", value: 5000 }] },
            { name: "Caramel Latte", desc: "", prices: [{ label: "", value: 5200 }] },
            { name: "Vainilla Latte", desc: "", prices: [{ label: "", value: 5200 }] },
            { name: "Capuccino", desc: "", prices: [{ label: "Med", value: 4800 }, { label: "Gr", value: 5200 }] },
            { name: "Capuccino italiano", desc: "2 shots de café + canela + cacao", prices: [{ label: "", value: 5500 }] },
            { name: "Mocaccino", desc: "2 shots de café + chocolate 70% cacao", prices: [{ label: "", value: 6500 }] },
            { name: "Flat White", desc: "2 shots de café + leche", prices: [{ label: "Med", value: 5000 }, { label: "Gr", value: 5500 }] },
            { name: "Lágrima", desc: "", prices: [{ label: "Med", value: 4700 }, { label: "Gr", value: 5000 }] },
            { name: "Chocolatada", desc: "", prices: [{ label: "", value: 5500 }] },
            { name: "Plantado Latte", desc: "Shot de café + syrup de banana + salsa de dulce de leche", prices: [{ label: "Med", value: 5800 }, { label: "Gr", value: 6500 }] }
          ]
        }
      ],
      extras: [
        { label: "Adicional shot de café", value: 2500, prefix: "" },
        { label: "Leche vegetal Oatly de avena", value: 1000, prefix: "+" }
      ],
      note: "Todas nuestras bebidas se vaporizan a 65º. Si lo querés a mayor temperatura, avisanos :)"
    },
    {
      id: "frias",
      label: "Café frío &amp; otras bebidas",
      groups: [
        {
          title: "Café frío",
          wide: false,
          items: [
            { name: "Iced Americano", desc: "", prices: [{ label: "", value: 4700 }] },
            { name: "Iced Latte", desc: "", prices: [{ label: "", value: 5200 }] },
            { name: "Iced Caramel Latte", desc: "", prices: [{ label: "", value: 5500 }] },
            { name: "Iced Vainilla Latte", desc: "", prices: [{ label: "", value: 5500 }] },
            { name: "Iced Flat White", desc: "2 shots de café + leche", prices: [{ label: "", value: 5700 }] },
            { name: "Iced Plantado Latte", desc: "", prices: [{ label: "", value: 6200 }] },
            { name: "Iced Latte Frutilla", desc: "", prices: [{ label: "", value: 5400 }] },
            { name: "Chocolatada", desc: "", prices: [{ label: "", value: 5700 }] }
          ]
        },
        {
          title: "Otras bebidas",
          wide: false,
          items: [
            { name: "Limonada", desc: "Menta, jengibre y jugo de limón", prices: [{ label: "", value: 4200 }] },
            { name: "Limonada de hibiscus", desc: "", prices: [{ label: "", value: 4200 }] },
            { name: "Pomelada", desc: "", prices: [{ label: "", value: 4500 }] },
            { name: "Jugo de naranja", desc: "", prices: [{ label: "", value: 4500 }] },
            { name: "Licuado Plantado", desc: "Leche + banana + salsa de dulce de leche", prices: [{ label: "", value: 5000 }] },
            { name: "Agua sin gas", desc: "", prices: [{ label: "", value: 3000 }] },
            { name: "Agua con gas", desc: "", prices: [{ label: "", value: 3000 }] }
          ]
        }
      ],
      extras: [],
      note: ""
    },
    {
      id: "panaderia",
      label: "Panadería",
      groups: [
        {
          title: "Laminados",
          wide: false,
          items: [
            { name: "Medialuna dulce", desc: "", prices: [{ label: "", value: 2800 }] },
            { name: "Medialuna de grasa", desc: "", prices: [{ label: "", value: 3100 }] },
            { name: "Croissant", desc: "", prices: [{ label: "", value: 3500 }] },
            { name: "Roll de canela", desc: "", prices: [{ label: "", value: 5600 }] },
            { name: "Pan suizo de chocolate", desc: "", prices: [{ label: "", value: 5600 }] }
          ]
        },
        {
          title: "Pastelería",
          wide: false,
          items: [
            { name: "Alfajores / Cookies", desc: "Consultá opciones del día en el mostrador", prices: [] },
            { name: "Chipá", desc: "Sin TACC", prices: [{ label: "", value: 3500 }] },
            { name: "Budín de banana", desc: "", prices: [{ label: "", value: 4500 }] },
            { name: "Budín de banana Plantado", desc: "Tibio, con mermelada de frutos rojos casera", prices: [{ label: "", value: 4900 }] },
            { name: "Budín de zanahoria", desc: "Con frosting de mascarpone y naranja", prices: [{ label: "", value: 4900 }] }
          ]
        }
      ],
      extras: [],
      note: ""
    },
    {
      id: "comer",
      label: "Para comer",
      groups: [
        {
          title: "Prensados",
          wide: true,
          items: [
            { name: "Medialuna con jamón y queso", desc: "", prices: [{ label: "", value: 5000 }] },
            { name: "Croissant con jamón y queso", desc: "", prices: [{ label: "", value: 8000 }] },
            { name: "Chipá con jamón y queso", desc: "Sin TACC", prices: [{ label: "", value: 5600 }] },
            { name: "Tostado en pan brioche con jamón y queso", desc: "", prices: [{ label: "", value: 8900 }] },
            { name: "Chipá relleno con hongos salteados", desc: "Sin TACC · Veggie", prices: [{ label: "", value: 5900 }] },
            { name: "Pan de masa madre de 4 quesos", desc: "Con hilos de miel", prices: [{ label: "", value: 10500 }] },
            { name: "Pan brioche de lomito", desc: "Con queso cheddar y huevo mollet", prices: [{ label: "", value: 11500 }] },
            { name: "Plantado", desc: "Pan de masa madre, pastrón, queso dambo, pepinillos y mostaza dijon", prices: [{ label: "", value: 12000 }] }
          ]
        },
        {
          title: "Tostones",
          wide: false,
          items: [
            { name: "Señora Palta", desc: "Tostón de masa madre con semillas, palta y huevo mollet", prices: [{ label: "", value: 9200 }] },
            { name: "Hummus Silvestre", desc: "Semillas, hummus, tomates cherry confitados y hongos", prices: [{ label: "", value: 8500 }] },
            { name: "Plato Plantado", desc: "2 tostones con palta, huevo mollet, tomates confitados y jamón natural", prices: [{ label: "", value: 12500 }] }
          ]
        },
        {
          title: "Desayunos",
          wide: false,
          items: [
            { name: "Tostadas de pan brioche o integral", desc: "Dip de queso crema y mermelada de frutos rojos", prices: [{ label: "", value: 5500 }] },
            { name: "Tostadas de pan de masa madre", desc: "Mantequilla de maní, banana y mermelada de frutos rojos", prices: [{ label: "", value: 6500 }] },
            { name: "Yogur sin azúcar con granola Plantada", desc: "Sin TACC, frutas frescas y miel", prices: [{ label: "", value: 8100 }] },
            { name: "Bowl de frutas de estación", desc: "", prices: [{ label: "", value: 6000 }] }
          ]
        }
      ],
      extras: [],
      note: "Consultar opción veggie en prensados. Te invitamos a ver nuestras opciones del día en el mostrador."
    },
    {
      id: "combos",
      label: "Combos",
      groups: [
        {
          title: "Combos",
          wide: true,
          items: [
            { name: "Clásico", desc: "2 medialunas + café", prices: [{ label: "", value: 9000 }] },
            { name: "Buen día", desc: "2 tostadas con queso y mermelada + café", prices: [{ label: "", value: 9200 }] },
            { name: "Saladito", desc: "Tostado de jamón y queso + café", prices: [{ label: "", value: 12500 }] }
          ]
        }
      ],
      extras: [
        { label: "Adicional 2 huevos", value: 3000, prefix: "" },
        { label: "Adicional 2 tostadas", value: 4000, prefix: "" }
      ],
      note: ""
    }
  ]
};
