import { Component } from '@angular/core';

@Component({
  standalone: true,
  template: `
    <article class="legal-page">
      <header class="intro legal-intro">
        <div class="shell">
          <span class="eyebrow">INFORMACIÓN LEGAL</span>
          <h1>Política de privacidad</h1>
          <p>
            NAVASUR.COM (en adelante, “NAVASUR”) está totalmente comprometida con la protección de los visitantes y clientes de nuestro sitio web.
          </p>
        </div>
      </header>

      <div class="section shell legal-content">
        <section aria-labelledby="compromiso">
          <h2 id="compromiso">Compromiso de NAVASUR</h2>
          <p>
            No revelaremos información sobre nuestros clientes a terceros, excepto cuando hacerlo forme parte del servicio que le proporcionamos, como por ejemplo al organizar la entrega de un producto en su dirección, al realizar las comprobaciones de crédito y seguridad y para investigaciones de mercado y perfiles de clientes, o cuando tengamos su permiso expreso para hacerlo.
          </p>
        </section>

        <section aria-labelledby="consentimiento">
          <h2 id="consentimiento">Su consentimiento</h2>
          <p>
            No comunicaremos su nombre, dirección, dirección de correo electrónico, información de tarjeta de crédito o información personal a terceros sin su permiso, si bien no podemos ser responsables de las acciones de sitios web de terceros desde los que usted se haya conectado y haya sido redirigido al sitio web de NAVASUR.
          </p>
        </section>

        <section aria-labelledby="marketing">
          <h2 id="marketing">Comunicación y marketing</h2>
          <p>
            Si ha realizado una adquisición en nuestra tienda, podremos enviarle ocasionalmente información por correo electrónico, correo postal o teléfono sobre nuestros productos más recientes, noticias y ofertas especiales. También podrá recibir comunicaciones enviadas por nosotros o por terceros seleccionados cuando se convierta en miembro de NAVASUR.
          </p>
          <p>
            Todos los miembros de NAVASUR tienen la opción de darse de alta para recibir comunicaciones de marketing enviadas por nosotros y/o por terceros seleccionados. Si en cualquier momento no desea continuar recibiendo comunicaciones de marketing, puede evitarlo enviándonos un correo indicando que quiere darse de baja o pulsando el vínculo “cancelar suscripción” en cualquier correo electrónico que le enviemos.
          </p>
        </section>

        <section aria-labelledby="cookies">
          <h2 id="cookies">¿Qué son las cookies?</h2>
          <p>
            Una cookie es un pequeño archivo de información que se envía a su ordenador y se almacena en su disco duro. Si se ha registrado con nosotros, su ordenador almacenará una cookie de identificación que le ahorrará tiempo cada vez que vuelva a visitar NAVASUR, recordando su dirección de correo electrónico. Puede cambiar la configuración de su navegador para evitar que se almacenen cookies en su ordenador sin su permiso expreso.
          </p>
        </section>

        <section aria-labelledby="estadisticas">
          <h2 id="estadisticas">Estadísticas del sitio</h2>
          <p>
            Utilizamos una empresa independiente de medición e investigación para recopilar los datos relativos a los visitantes de este sitio web en nuestro nombre, utilizando cookies y el código integrado en el sitio. Tanto las cookies como el código integrado en el sitio proporcionan información estadística sobre las visitas a las páginas del sitio, la duración de cada visualización individual de una página, los itinerarios de los visitantes a través del sitio web, datos sobre la configuración de pantalla de los visitantes y otra información general. NAVASUR utiliza y almacena este tipo de información, al igual que hace con la obtenida por otras cookies utilizadas en el sitio web, para ayudar a mejorar los servicios prestados a los usuarios.
          </p>
        </section>

        <section aria-labelledby="terceros">
          <h2 id="terceros">Sitios de terceros</h2>
          <p>
            Nuestro sitio web puede contener enlaces desde y hacia sitios web de las redes de las que somos socios, anunciantes y otros terceros. Si sigue un enlace hasta cualquiera de estos sitios web, tenga en cuenta que ellos tendrán sus propias políticas de privacidad y que no aceptamos ninguna responsabilidad por dichas políticas. Compruebe esas políticas antes de enviar cualquier información personal a dichos sitios web.
          </p>
        </section>

        <section aria-labelledby="datos">
          <h2 id="datos">Comprobación de sus datos</h2>
          <p>
            Si desea comprobar la información que haya enviado a NAVASUR, puede hacerlo poniéndose en contacto con nosotros por medio de la dirección postal o de la dirección de correo electrónico que se indican en la web. Según nuestros procedimientos de seguridad, es posible que le solicitemos una prueba de su identidad antes de revelar información.
          </p>
        </section>
      </div>
    </article>
  `,
})
export class PrivacyPage {}
