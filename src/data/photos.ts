/** Openly licensed photographs. Keep credit and licence with every use. */
const stately = {
  author: 'Paulo SP',
  licence: 'CC BY-SA 4.0',
  page: 'https://commons.wikimedia.org/wiki/File:Stately_home_from_Katampe_Hill,_Abuja,_Nigeria_-_2019-11-08_-_IMG_9764.jpg',
};

export const photos = {
  abuja: {
    src: '/images/abuja-katampe-view.jpg',
    alt: 'Homes and apartment blocks below the hills of Abuja in evening light',
    place: 'Abuja from Katampe Hill',
    author: 'Kritzolina',
    licence: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:View_of_Abuja_from_Katampe_hill_01.jpg',
  },
  abakaliki: {
    src: '/images/abakaliki-rooftops.jpg',
    alt: 'Rooftops of homes stretching to the horizon under a cloudy sky in Abakaliki',
    place: 'Abakaliki',
    author: 'Johnnybam',
    licence: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Elevated_View_of_Abakaliki_Cityscape_and_Residential_Neighborhoods_in_Akwa_Anambra_state.jpg',
  },
};

/** Property pictures are cropped from one photograph and illustrate sample listings only. */
export const propertyPhotoCredit = { ...stately, note: 'cropped' };
