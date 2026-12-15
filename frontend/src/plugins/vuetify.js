import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'agenda',
    themes: {
      agenda: {
        dark: false,
        colors: {
          primary: '#0F4C5C',
          secondary: '#5F7A61',
          accent: '#E09F3E',
          background: '#F6F5F1',
          surface: '#FFFFFF',
          error: '#B3261E',
        },
      },
    },
  },
})
