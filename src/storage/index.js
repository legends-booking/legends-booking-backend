const impl = process.env.STORAGE_IMPL === 'oracle'?
    import('./oci.js') :
    import('./local.js');

export  default {impl};