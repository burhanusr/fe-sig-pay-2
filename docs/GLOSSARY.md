# SIG Pay

Pusat payment gateway internal PT Saraswanti Indo Genetech yang menghubungkan aplikasi internal ke berbagai penyedia layanan pembayaran eksternal melalui portal operasional dan halaman checkout terpadu.

## Language

### Core Payment Domain

**Tenant**:
Aplikasi internal PT Saraswanti Indo Genetech yang terintegrasi ke SIG Pay pada satu **Environment** tertentu (`sandbox` atau `production`) dengan satu pasang kredensial S2S dan satu tautan **VendorAccount**.
_Avoid_: Application, Merchant, Client

**Vendor**:
Penyedia layanan payment gateway eksternal seperti E2Pay, Midtrans, atau Xendit.
_Avoid_: Gateway, Provider, Driver

**VendorAccount**:
Identitas satu akun merchant milik SIG pada satu **Vendor** yang mencakup seluruh **Environment** yang disediakan **Vendor** tersebut dan dikelola di sisi server. Semua akun yang terdaftar dianggap aktif.
_Avoid_: Merchant, VendorConfig

**Environment**:
Lingkungan Sandbox atau Production tempat sebuah **Payment** diproses. Environment ditentukan oleh **Payment** dan **Tenant**, bukan oleh **VendorAccount**. Simulator hanya tersedia di Sandbox.
_Avoid_: Mode, Stage

**PaymentMethod**:
Kelompok cara pembayaran standar di SIG Pay seperti Virtual Account, QRIS, E-Wallet, Retail OTC, atau Kartu Kredit.
_Avoid_: PaymentCategory, ChannelCategory

**PaymentChannel**:
Saluran pembayaran spesifik di bawah satu **PaymentMethod** (seperti BCA Virtual Account, OVO, atau QRIS) yang dapat dipetakan ke berbagai **Vendor** melalui **VendorChannel**.
_Avoid_: TxnChannel, SubMethod

**VendorChannel**:
Pemetaan antara satu **Vendor** dan satu **PaymentChannel** yang mendefinisikan kode channel milik vendor serta batasan operasionalnya.
_Avoid_: VendorPaymentMethod, ChannelMapping

**Payment**:
Satu tagihan pembayaran yang dibuat oleh **Tenant** untuk satu pesanan atau invoice milik customer.
_Avoid_: Transaction, Order

**PaymentAttempt**:
Satu percobaan pembayaran ke **VendorAccount** untuk sebuah **Payment** menggunakan satu **PaymentChannel** tertentu.
_Avoid_: Charge, VendorTransaction

**VendorCallback**:
Satu notifikasi masuk dari **Vendor** ke SIG Pay yang melaporkan perubahan status **PaymentAttempt**.
_Avoid_: InboundWebhook, IPN

**WebhookDelivery**:
Satu catatan pengiriman notifikasi keluar dari SIG Pay ke **Tenant** ketika status **Payment** berubah, beserta riwayat percobaan pengirimannya.
_Avoid_: WebhookLog

### Frontend Surfaces

**AdminPortal**:
Antarmuka manajemen internal SIG Pay yang dilindungi autentikasi dan RBAC bagi staf operasional untuk mengelola **Vendor**, **VendorAccount**, **PaymentMethod**, **PaymentChannel**, **VendorChannel**, **Tenant**, **Payment**, **VendorCallback**, dan **WebhookDelivery**.
_Avoid_: Backoffice, CMS, AdminDashboard

**HostedCheckout**:
Halaman pembayaran publik SIG Pay yang diakses end-customer menggunakan `checkoutToken` untuk memilih atau mengganti **PaymentChannel** dan menyelesaikan **Payment**.
_Avoid_: PaymentPage, CheckoutForm

**CheckoutSDK**:
Skrip JavaScript mandiri yang disematkan pada aplikasi **Tenant** untuk membuka **HostedCheckout** di dalam modal iframe dan meneruskan event hasil pembayaran ke halaman induk.
_Avoid_: PaymentWidget, EmbedScript
