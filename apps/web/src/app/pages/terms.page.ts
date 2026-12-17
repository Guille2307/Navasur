import { Component } from '@angular/core';

@Component({
  standalone: true,
  template: `
    <article class="legal-page">
      <header class="intro legal-intro">
        <div class="shell">
          <span class="eyebrow">INFORMACIÓN LEGAL</span>
          <h1>Términos y condiciones</h1>
          <p>
            NAVASUR es una compañía registrada en España. El acceso a los productos y servicios disponibles a través de este sitio web y el uso de los mismos están sujetos a las siguientes condiciones generales.
          </p>
        </div>
      </header>

      <div class="section shell legal-content">
        <section aria-labelledby="condiciones">
          <h2 id="condiciones">Condiciones generales</h2>
          <p>
            Por el hecho de utilizar los servicios, usted acepta todas las condiciones generales del servicio, con las actualizaciones que cada cierto tiempo puedan realizarse en los mismos.
          </p>
        </section>

        <section aria-labelledby="venta">
          <h2 id="venta">La venta de productos</h2>
          <p>
            Todas las compras realizadas a través de navasur.com quedan sometidas a la normativa vigente española y comunitaria, así como al resto de disposiciones legales que afecten a las transacciones internacionales. Las compras efectuadas en navasur.com están sujetas al IVA legalmente establecido y vigente en cada momento.
          </p>
          <p>
            Las características de los productos y sus precios aparecerán en pantalla. Los artículos y servicios estarán disponibles para su venta hasta fin de existencias. Los precios indicados en pantalla son en euros, IVA incluido, y son los vigentes, salvo error mecanográfico. Las ofertas están debidamente marcadas e identificadas como tales. Su plazo de validez tiene efectividad mientras aparecen en pantalla.
          </p>
        </section>

        <section aria-labelledby="pedidos">
          <h2 id="pedidos">Pedidos</h2>
          <p>
            El cliente que quiera realizar una compra en navasur.com deberá visualizar las condiciones generales de venta que se incluyen en el apartado correspondiente de la página principal. La formalización de un pedido se entenderá realizada bajo la total aceptación de las condiciones generales de venta contenidas en la página.
          </p>
          <p>
            Los productos se enviarán a la dirección de entrega que usted nos indique. navasur.com se reserva el derecho de rechazar cualquier pedido aun estando pagado, devolviendo en este caso la totalidad del pago.
          </p>
        </section>

        <section aria-labelledby="atencion">
          <h2 id="atencion">Atención al cliente</h2>
          <p>
            Si no queda satisfecho con los productos adquiridos en navasur.com, los podrá devolver en un plazo no superior a 7 días, contados a partir de la recepción del producto. Las devoluciones se deberán enviar junto con la copia del albarán que acompaña el envío. Para cualquier posible incidencia o reclamación, le recomendamos que se ponga en contacto con nosotros por correo electrónico en navasur@gmail.com.
          </p>
          <p>
            La devolución del importe se efectuará mediante abono. Las normas respecto a las devoluciones, reclamaciones, garantía y emisión de facturas son las siguientes: no se admitirán devoluciones que no vengan en su embalaje original y con el producto en perfecto estado. La factura de entrega tiene validez como garantía del fabricante y tendrá efecto a partir del día en que se realiza la entrega en el domicilio del comprador.
          </p>
          <p>
            Las reclamaciones por posibles incidencias, como que el producto se entregue deteriorado, equivocado o por cualquier otra causa susceptible de reclamación, se tratarán de la siguiente forma: el cliente debe contactar con navasur.com en el plazo de 7 días y navasur.com se compromete a entregar al cliente otro producto en perfecto estado en cuanto se reciba el producto defectuoso.
          </p>
        </section>

        <section aria-labelledby="envios">
          <h2 id="envios">Envíos y entregas</h2>
          <p>
            Los envíos generados a través de los pedidos se gestionarán mediante empresas privadas de mensajería y transporte.
          </p>
          <p>
            Navasur.com posee suficiente material en reserva para efectuar el envío. Mientras el comprador se retrasa en sus obligaciones, navasur.com no está obligado a servir.
          </p>
          <p>
            Verificado el pago de la compra, la mercancía se entregará en un plazo no superior a 7 días hábiles a contar desde el día siguiente de la citada verificación. La compra efectuada en sábado, domingo o festivo se entiende efectuada el siguiente lunes o día hábil.
          </p>
        </section>

        <section aria-labelledby="facturacion">
          <h2 id="facturacion">Facturación</h2>
          <p>
            Sin acuerdo convencional, nuestras entregas se entienden provistas de stock. Para la facturación son válidos los precios vigentes en ese día. Si varían, el cliente puede reclamar y devolver el material pedido dentro de un plazo de 7 días después de la entrega.
          </p>
          <p>Los precios se entienden con IVA incluido.</p>
        </section>

        <section aria-labelledby="garantia">
          <h2 id="garantia">Garantía</h2>
          <p>
            Todas las informaciones que ofrece navasur.com aparecen presentadas de forma óptima y según el proceso y aplicación de nuestros productos. No se excluye al comprador de poseer conocimientos propios.
          </p>
        </section>
      </div>
    </article>
  `,
})
export class TermsPage {}
