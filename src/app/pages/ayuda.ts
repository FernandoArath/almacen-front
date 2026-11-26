import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Icon } from '../core/icon';
import { ToastService } from '../core/toast.service';

interface Pregunta {
  pregunta: string;
  respuesta: string;
}

@Component({
  selector: 'app-ayuda',
  imports: [RouterLink, Icon],
  templateUrl: './ayuda.html',
})
export class Ayuda {
  private readonly toast = inject(ToastService);

  private readonly faq: Pregunta[] = [
    {
      pregunta: '¿Cómo inicio sesión en el sistema?',
      respuesta: 'Escribe tu usuario y contraseña en la pantalla de inicio y presiona «Iniciar sesión». Si aún no tienes cuenta, solicítala al administrador.',
    },
    {
      pregunta: '¿Qué hago si olvidé mi contraseña?',
      respuesta: 'En la pantalla de inicio elige «Recuperar contraseña», escribe tu correo y te enviaremos un enlace para crear una nueva. El enlace es válido por 30 minutos.',
    },
    {
      pregunta: '¿Cómo registro una venta?',
      respuesta: 'Entra a Ventas, elige la cantidad de cada producto y presiona «Agregar al carrito». Luego ve al Carrito, selecciona el método de pago y presiona «Finalizar venta».',
    },
    {
      pregunta: '¿Dónde puedo consultar el inventario?',
      respuesta: 'En la sección Almacén puedes ver el precio, el stock y el estado de cada producto, registrar productos nuevos y agregar stock cuando llegue mercancía.',
    },
    {
      pregunta: '¿Cómo puedo revisar reportes?',
      respuesta: 'Puedes consultar el historial de ventas en la sección Compras, buscando por ID, fecha o monto. Para reportes más detallados, contacta al administrador.',
    },
  ];

  readonly busqueda = signal('');
  readonly preguntas = computed(() => {
    const t = this.busqueda().trim().toLowerCase();
    return this.faq.filter((f) => !t || (f.pregunta + ' ' + f.respuesta).toLowerCase().includes(t));
  });

  solicitar(): void {
    // TODO (backend): enviar la solicitud de ayuda al administrador.
    this.toast.mostrar('Solicitud enviada al administrador');
  }
}
