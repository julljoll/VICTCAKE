
export const NAV_LINKS = [
  { label: "Inicio", href: "#" },
  { label: "Pasteles", href: "#catalog" },
  { label: "Pago", href: "#payment" }
];

export const ID_TYPES = ['V', 'E', 'P', 'G', 'J', 'C'];

export const DEFAULT_BANK_DETAILS = {
  bank: "Banco Mercantil",
  code: "0105",
  id: "J-123456789",
  phone: "0414-123-4567"
};

export const VENEZUELA_PHONE_PREFIXES = ['0412', '0414', '0424', '0416', '0426'];

export const VENEZUELAN_BANKS = [
    { code: "0102", name: "Banco de Venezuela" },
    { code: "0105", name: "Mercantil" },
    { code: "0134", name: "Banesco" },
    { code: "0108", name: "Provincial" },
    { code: "0191", name: "BNC" },
    { code: "0163", name: "Banco del Tesoro" },
    { code: "0175", name: "Bicentenario" }
];

// Updated catalog: Victcake Selection
export const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: 'Red Velvet Supreme',
    price: 25.00,
    stock: 10,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC92fSHOGRqZlHEnImyGnyvXY061UUaM_6OPZYIWO4HX574JXRNjbd974PIqD_GX75YlyiETCKi15cAjpMYEnsvqvlzuX3r1NQ1zYAWTYrBavUoU4wgf6Z9aihaz6An9p2-Dn-tglnFveMWDIvLMhtpNt58vUUYdwAitF0mgFQ08eI0jDlmlyh9xoUNC9Va6680FdPBj2A7JmOCy0HHhoLTHc66gUg8XAYMFZ611ngWPknwgZTfUsoRIBYTLie94uZJxsIQnMXF74s',
    features: ['Bizcocho aterciopelado', 'Queso crema artesanal', 'Sabor suave y único']
  },
  {
    id: 2,
    name: 'Chocolate Truffle',
    price: 30.00, 
    stock: 8,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCvgN5u3CYkPbzK3XgiZJz6bHuPX6I3kEv0H4UO7J1qqiMpsiytMx5R9OVdqcjtm9HgmvgH-0Zd4RhhpQ4X9yfdC4qaam9UfFmxT15167VB70VJu6cs5wUmuZhO5K-EbutKPILxcXdRxoAVumK5dbApl5h5aWRbRrhmWDFBZEIOUTNhRNlcCQxeQMvPQE0zZsC6XqU1skc4cAAlxdhXoihc6Zg6VdzcHBnOirtJLNoTbxMMaU76_95TdzE2fgeF2gUT607W1hJGDNw',
    features: ['Cacao 70%', 'Ganache de trufa', 'Bizcocho húmedo']
  },
  {
    id: 3,
    name: 'Vainilla & Arequipe',
    price: 22.00,
    stock: 12,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQy4YLGLaH6bF1fomZxG48gQ3IeZrU6qw_B-GpoNki4Uh737xeFjW_mQd0c0H-YLRLp_JACAG31BgWGxBXoK6kCT8onZZJgRtm7RG8GM9Yp0ahVLuxL9gCpT8nQ3EJKmEacp3tUiocpfJ_eiLS-xTifLRK6w5GchM95gRG8lq6jYsbB4iHmhxc_KoCRVzNN1F5zIHmL3TQJbVlcWaiNke6JtcgQj-71r-coJ7Iq48qabF1RZmoniGCOBg6PM-Xt--gxmaDKwk0mWc',
    features: ['Clásico casero', 'Dulce de leche cremoso', 'Toque gourmet']
  },
  {
    id: 4,
    name: 'Fresa Chantilly',
    price: 28.00,
    stock: 5,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCxZu2qZHmcEIWq6MYpJKxhi1PB4MzvhO-k2ZVc1tzagfnDCj6XQnAlEeKQ43Cbf0P_ZGCyZAobmUxGnVST1BCt2rUAL1bGL4vGDCVSMPe5DLQgwmjlP86dStZE1CFHUZET5f3ZLZ-DmWK0kCRTbrwCNBLhgi30M73IN7olClnGOvHCOPuKgFuJg5xme8nhyInhWCSyNPIkU1aM3tSDcemqX7T31xFgLV7c9q0Q4G3YAL010sPEbD9ksHGN-rhqhQXyfdMhCf-Cj6E',
    features: ['Fresas frescas', 'Crema Chantilly', 'Ligera y dulce']
  },
  {
    id: 5,
    name: 'Zanahoria Especial',
    price: 26.00,
    stock: 7,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBF-Gy8Qk_Ijd4rtsFGjxOPgFP95AxGymgUo2BBAsAhwKmFG6x8MR-2XA-X50r2-9eQlWPbOiHrMbVDqDeylrYhp_yQcOsBSX4nnJo9vSNoMOb2lw1v2fSDzgeBdEFuzPQaprsoKbI1ji3N9bsSDEatR4i3sgrm-lnLl8JDaByQgWXmU1NU8f9_j2t_uYH7pdQhI21leoDLmqq6ybCAB0UHI0gkKmoc-JYU9sHyQWuQvsC6aXWADhycnoawpmD43rnA7w067PCdUKk',
    features: ['Nueces selectas', 'Especias aromáticas', 'Cobertura de queso']
  },
  {
    id: 6,
    name: 'Tres Leches',
    price: 24.00,
    stock: 10,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB_jwp3Q6AlzLexrTjc8NvU6xTEQtQ2vT1YAERi6W_q233SvzbbhIbRnFwqiBYv6aEHtUKF_48ASO4tWkLSvt-B4Ik2SjZ4wqT-4LTN8THOF21Us1gGELDUA47kwBAHBsutwd7elnneaHDAVnc17RhARysjUQogbhIsU035MamTdHNgp0w9qApHLwRpv2RidCPSGNQ4h92a0YSC2h8B55yYvgnmSHH3jmVNLqrWboRP5cVlphO0lg_8Ee9Ek-ZyynqKJIef7rr-rkc',
    features: ['Tradición venezolana', 'Bien húmeda', 'Merengue suizo']
  },
  {
    id: 7,
    name: 'Marquesa Chocolate',
    price: 20.00,
    stock: 15,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA_7AgLf2Sq0lbgkAHraZn6UaAvEyMzoDJWJM01wMzITNsvgN2HpnxkHKgAfxd0852FPyA-A6KNHQ00Os3aqhvojZbZGSLXAOjGT8E2S66Pq4JZm-gSaw0pCXg5hcoGGL_Q6uZVXUbA1F_br7ZlS2ItLgxeFabJIBfrl_35CeRzTUuQvCEOLUYW0VYaadAov2zcKifDv7zztL6q59OX7NuQBzz_PkJ1daGFz2-_MefwwQuOSd5pGDrWoTh5J_znT31co0Kw3C1aJOI',
    features: ['Postre frío', 'Galleta María', 'Pudín de chocolate']
  },
  {
    id: 8,
    name: 'Pie de Limón',
    price: 22.00,
    stock: 6,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBrdBVK6JFDEGbsd71cNZQSYdf59IyhUOq7pgltJ5aOuVRHebg-EY27cSDULoninvE8urWKWC1fdFs_9tU1aCP3gBEL00iVtQS4p7reWV0zl5ytS1vtkJhxpl27njBZjWpxlr-d_uCvmd79Zm_s4hYs8_Cb4Z38M8RMSJCG1CiWtC_18xOYFOOfY3vmQqCr-_1CaYiRuKgHd7YN1G_RfvEWxhZEhu6pGVQ_eCf9DZHdmItgNywUvI100JYA37Ul4K01nRy-shU4DVM',
    features: ['Cítrico y dulce', 'Base crujiente', 'Merengue tostado']
  },
  {
    id: 9,
    name: 'Cheesecake Fresa',
    price: 32.00,
    stock: 4,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBe5lcPG5QmyMty3bOiRwqBAjjua-FBcyWfp1PZol5IiGIFukwR5z0bfGW0AEhkJL-ICWd0VLMAtHKuW4fC6-tQ8ay0F4HGyZwEnvLRUn74WdNFwQKPd00HF63CcXuRMCj_Pnfp24qomoqJHBXxcxFOx0SSJRb1fS0Zm346xWPT22o0YxdVqNB0K_TRcgUJIxFC8A5GRnahCnddXkiRIPCbzkSXE5lyfcNkOEzntUU-czv--LqUbrM5LjTODUX6BxNLBTbcqD7ZZb0',
    features: ['Estilo New York', 'Topping de fresa', 'Super cremoso']
  }
];
