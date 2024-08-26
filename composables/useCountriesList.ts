export default function useCountriesList() {
  const { t } = useI18n()

  const countriesList = computed(() => {
    const options = [
      {
        label: t('Afghanistan'),
        value: 'Afghanistan',
      },
      {
        label: t('Åland Islands'),
        value: 'Åland Islands',
      },
      {
        label: t('Albania'),
        value: 'Albania',
      },
      {
        label: t('Algeria'),
        value: 'Algeria',
      },
      {
        label: t('American Samoa'),
        value: 'American Samoa',
      },
      {
        label: t('Andorra'),
        value: 'Andorra',
      },
      {
        label: t('Angola'),
        value: 'Angola',
      },
      {
        label: t('Anguilla'),
        value: 'Anguilla',
      },
      {
        label: t('Antarctica'),
        value: 'Antarctica',
      },
      {
        label: t('Antigua and Barbuda'),
        value: 'Antigua and Barbuda',
      },
      {
        label: t('Argentina'),
        value: 'Argentina',
      },
      {
        label: t('Armenia'),
        value: 'Armenia',
      },
      {
        label: t('Aruba'),
        value: 'Aruba',
      },
      {
        label: t('Australia'),
        value: 'Australia',
      },
      {
        label: t('Austria'),
        value: 'Austria',
      },
      {
        label: t('Azerbaijan'),
        value: 'Azerbaijan',
      },
      {
        label: t('Bahamas'),
        value: 'Bahamas',
      },
      {
        label: t('Bahrain'),
        value: 'Bahrain',
      },
      {
        label: t('Bangladesh'),
        value: 'Bangladesh',
      },
      {
        label: t('Barbados'),
        value: 'Barbados',
      },
      {
        label: t('Belarus'),
        value: 'Belarus',
      },
      {
        label: t('Belgium'),
        value: 'Belgium',
      },
      {
        label: t('Belize'),
        value: 'Belize',
      },
      {
        label: t('Benin'),
        value: 'Benin',
      },
      {
        label: t('Bermuda'),
        value: 'Bermuda',
      },
      {
        label: t('Bhutan'),
        value: 'Bhutan',
      },
      {
        label: t('Bolivia'),
        value: 'Bolivia',
      },
      {
        label: t('Bosnia and Herzegovina'),
        value: 'Bosnia and Herzegovina',
      },
      {
        label: t('Botswana'),
        value: 'Botswana',
      },
      {
        label: t('Bouvet Island'),
        value: 'Bouvet Island',
      },
      {
        label: t('Brazil'),
        value: 'Brazil',
      },
      {
        label: t('British Indian Ocean Territory'),
        value: 'British Indian Ocean Territory',
      },
      {
        label: t('British Virgin Islands'),
        value: 'British Virgin Islands',
      },
      {
        label: t('Brunei'),
        value: 'Brunei',
      },
      {
        label: t('Bulgaria'),
        value: 'Bulgaria',
      },
      {
        label: t('Burkina Faso'),
        value: 'Burkina Faso',
      },
      {
        label: t('Burundi'),
        value: 'Burundi',
      },
      {
        label: t('Cambodia'),
        value: 'Cambodia',
      },
      {
        label: t('Cameroon'),
        value: 'Cameroon',
      },
      {
        label: t('Canada'),
        value: 'Canada',
      },
      {
        label: t('Cape Verde'),
        value: 'Cape Verde',
      },
      {
        label: t('Caribbean Netherlands'),
        value: 'Caribbean Netherlands',
      },
      {
        label: t('Cayman Islands'),
        value: 'Cayman Islands',
      },
      {
        label: t('Central African Republic'),
        value: 'Central African Republic',
      },
      {
        label: t('Chad'),
        value: 'Chad',
      },
      {
        label: t('Chile'),
        value: 'Chile',
      },
      {
        label: t('China'),
        value: 'China',
      },
      {
        label: t('Christmas Island'),
        value: 'Christmas Island',
      },
      {
        label: t('Cocos (Keeling) Islands'),
        value: 'Cocos (Keeling) Islands',
      },
      {
        label: t('Colombia'),
        value: 'Colombia',
      },
      {
        label: t('Comoros'),
        value: 'Comoros',
      },
      {
        label: t('Cook Islands'),
        value: 'Cook Islands',
      },
      {
        label: t('Costa Rica'),
        value: 'Costa Rica',
      },
      {
        label: t('Croatia'),
        value: 'Croatia',
      },
      {
        label: t('Cuba'),
        value: 'Cuba',
      },
      {
        label: t('Curaçao'),
        value: 'Curaçao',
      },
      {
        label: t('Cyprus'),
        value: 'Cyprus',
      },
      {
        label: t('Czechia'),
        value: 'Czechia',
      },
      {
        label: t('Denmark'),
        value: 'Denmark',
      },
      {
        label: t('Djibouti'),
        value: 'Djibouti',
      },
      {
        label: t('Dominica'),
        value: 'Dominica',
      },
      {
        label: t('Dominican Republic'),
        value: 'Dominican Republic',
      },
      {
        label: t('DR Congo'),
        value: 'DR Congo',
      },
      {
        label: t('Ecuador'),
        value: 'Ecuador',
      },
      {
        label: t('Egypt'),
        value: 'Egypt',
      },
      {
        label: t('El Salvador'),
        value: 'El Salvador',
      },
      {
        label: t('Equatorial Guinea'),
        value: 'Equatorial Guinea',
      },
      {
        label: t('Eritrea'),
        value: 'Eritrea',
      },
      {
        label: t('Estonia'),
        value: 'Estonia',
      },
      {
        label: t('Eswatini'),
        value: 'Eswatini',
      },
      {
        label: t('Ethiopia'),
        value: 'Ethiopia',
      },
      {
        label: t('Falkland Islands'),
        value: 'Falkland Islands',
      },
      {
        label: t('Faroe Islands'),
        value: 'Faroe Islands',
      },
      {
        label: t('Fiji'),
        value: 'Fiji',
      },
      {
        label: t('Finland'),
        value: 'Finland',
      },
      {
        label: t('France'),
        value: 'France',
      },
      {
        label: t('French Guiana'),
        value: 'French Guiana',
      },
      {
        label: t('French Polynesia'),
        value: 'French Polynesia',
      },
      {
        label: t('French Southern and Antarctic Lands'),
        value: 'French Southern and Antarctic Lands',
      },
      {
        label: t('Gabon'),
        value: 'Gabon',
      },
      {
        label: t('Gambia'),
        value: 'Gambia',
      },
      {
        label: t('Georgia'),
        value: 'Georgia',
      },
      {
        label: t('Germany'),
        value: 'Germany',
      },
      {
        label: t('Ghana'),
        value: 'Ghana',
      },
      {
        label: t('Gibraltar'),
        value: 'Gibraltar',
      },
      {
        label: t('Greece'),
        value: 'Greece',
      },
      {
        label: t('Greenland'),
        value: 'Greenland',
      },
      {
        label: t('Grenada'),
        value: 'Grenada',
      },
      {
        label: t('Guadeloupe'),
        value: 'Guadeloupe',
      },
      {
        label: t('Guam'),
        value: 'Guam',
      },
      {
        label: t('Guatemala'),
        value: 'Guatemala',
      },
      {
        label: t('Guernsey'),
        value: 'Guernsey',
      },
      {
        label: t('Guinea'),
        value: 'Guinea',
      },
      {
        label: t('Guinea-Bissau'),
        value: 'Guinea-Bissau',
      },
      {
        label: t('Guyana'),
        value: 'Guyana',
      },
      {
        label: t('Haiti'),
        value: 'Haiti',
      },
      {
        label: t('Heard Island and McDonald Islands'),
        value: 'Heard Island and McDonald Islands',
      },
      {
        label: t('Honduras'),
        value: 'Honduras',
      },
      {
        label: t('Hong Kong'),
        value: 'Hong Kong',
      },
      {
        label: t('Hungary'),
        value: 'Hungary',
      },
      {
        label: t('Iceland'),
        value: 'Iceland',
      },
      {
        label: t('India'),
        value: 'India',
      },
      {
        label: t('Indonesia'),
        value: 'Indonesia',
      },
      {
        label: t('Iran'),
        value: 'Iran',
      },
      {
        label: t('Iraq'),
        value: 'Iraq',
      },
      {
        label: t('Ireland'),
        value: 'Ireland',
      },
      {
        label: t('Isle of Man'),
        value: 'Isle of Man',
      },
      {
        label: t('Israel'),
        value: 'Israel',
      },
      {
        label: t('Italy'),
        value: 'Italy',
      },
      {
        label: t('Ivory Coast'),
        value: 'Ivory Coast',
      },
      {
        label: t('Jamaica'),
        value: 'Jamaica',
      },
      {
        label: t('Japan'),
        value: 'Japan',
      },
      {
        label: t('Jersey'),
        value: 'Jersey',
      },
      {
        label: t('Jordan'),
        value: 'Jordan',
      },
      {
        label: t('Kazakhstan'),
        value: 'Kazakhstan',
      },
      {
        label: t('Kenya'),
        value: 'Kenya',
      },
      {
        label: t('Kiribati'),
        value: 'Kiribati',
      },
      {
        label: t('Kosovo'),
        value: 'Kosovo',
      },
      {
        label: t('Kuwait'),
        value: 'Kuwait',
      },
      {
        label: t('Kyrgyzstan'),
        value: 'Kyrgyzstan',
      },
      {
        label: t('Laos'),
        value: 'Laos',
      },
      {
        label: t('Latvia'),
        value: 'Latvia',
      },
      {
        label: t('Lebanon'),
        value: 'Lebanon',
      },
      {
        label: t('Lesotho'),
        value: 'Lesotho',
      },
      {
        label: t('Liberia'),
        value: 'Liberia',
      },
      {
        label: t('Libya'),
        value: 'Libya',
      },
      {
        label: t('Liechtenstein'),
        value: 'Liechtenstein',
      },
      {
        label: t('Lithuania'),
        value: 'Lithuania',
      },
      {
        label: t('Luxembourg'),
        value: 'Luxembourg',
      },
      {
        label: t('Macau'),
        value: 'Macau',
      },
      {
        label: t('Madagascar'),
        value: 'Madagascar',
      },
      {
        label: t('Malawi'),
        value: 'Malawi',
      },
      {
        label: t('Malaysia'),
        value: 'Malaysia',
      },
      {
        label: t('Maldives'),
        value: 'Maldives',
      },
      {
        label: t('Mali'),
        value: 'Mali',
      },
      {
        label: t('Malta'),
        value: 'Malta',
      },
      {
        label: t('Marshall Islands'),
        value: 'Marshall Islands',
      },
      {
        label: t('Martinique'),
        value: 'Martinique',
      },
      {
        label: t('Mauritania'),
        value: 'Mauritania',
      },
      {
        label: t('Mauritius'),
        value: 'Mauritius',
      },
      {
        label: t('Mayotte'),
        value: 'Mayotte',
      },
      {
        label: t('Mexico'),
        value: 'Mexico',
      },
      {
        label: t('Micronesia'),
        value: 'Micronesia',
      },
      {
        label: t('Moldova'),
        value: 'Moldova',
      },
      {
        label: t('Monaco'),
        value: 'Monaco',
      },
      {
        label: t('Mongolia'),
        value: 'Mongolia',
      },
      {
        label: t('Montenegro'),
        value: 'Montenegro',
      },
      {
        label: t('Montserrat'),
        value: 'Montserrat',
      },
      {
        label: t('Morocco'),
        value: 'Morocco',
      },
      {
        label: t('Mozambique'),
        value: 'Mozambique',
      },
      {
        label: t('Myanmar'),
        value: 'Myanmar',
      },
      {
        label: t('Namibia'),
        value: 'Namibia',
      },
      {
        label: t('Nauru'),
        value: 'Nauru',
      },
      {
        label: t('Nepal'),
        value: 'Nepal',
      },
      {
        label: t('Netherlands'),
        value: 'Netherlands',
      },
      {
        label: t('New Caledonia'),
        value: 'New Caledonia',
      },
      {
        label: t('New Zealand'),
        value: 'New Zealand',
      },
      {
        label: t('Nicaragua'),
        value: 'Nicaragua',
      },
      {
        label: t('Niger'),
        value: 'Niger',
      },
      {
        label: t('Nigeria'),
        value: 'Nigeria',
      },
      {
        label: t('Niue'),
        value: 'Niue',
      },
      {
        label: t('Norfolk Island'),
        value: 'Norfolk Island',
      },
      {
        label: t('North Korea'),
        value: 'North Korea',
      },
      {
        label: t('North Macedonia'),
        value: 'North Macedonia',
      },
      {
        label: t('Northern Mariana Islands'),
        value: 'Northern Mariana Islands',
      },
      {
        label: t('Norway'),
        value: 'Norway',
      },
      {
        label: t('Oman'),
        value: 'Oman',
      },
      {
        label: t('Pakistan'),
        value: 'Pakistan',
      },
      {
        label: t('Palau'),
        value: 'Palau',
      },
      {
        label: t('Palestine'),
        value: 'Palestine',
      },
      {
        label: t('Panama'),
        value: 'Panama',
      },
      {
        label: t('Papua New Guinea'),
        value: 'Papua New Guinea',
      },
      {
        label: t('Paraguay'),
        value: 'Paraguay',
      },
      {
        label: t('Peru'),
        value: 'Peru',
      },
      {
        label: t('Philippines'),
        value: 'Philippines',
      },
      {
        label: t('Pitcairn Islands'),
        value: 'Pitcairn Islands',
      },
      {
        label: t('Poland'),
        value: 'Poland',
      },
      {
        label: t('Portugal'),
        value: 'Portugal',
      },
      {
        label: t('Puerto Rico'),
        value: 'Puerto Rico',
      },
      {
        label: t('Qatar'),
        value: 'Qatar',
      },
      {
        label: t('Republic of the Congo'),
        value: 'Republic of the Congo',
      },
      {
        label: t('Réunion'),
        value: 'Réunion',
      },
      {
        label: t('Romania'),
        value: 'Romania',
      },
      {
        label: t('Russia'),
        value: 'Russia',
      },
      {
        label: t('Rwanda'),
        value: 'Rwanda',
      },
      {
        label: t('Saint Barthélemy'),
        value: 'Saint Barthélemy',
      },
      {
        label: t('Saint Helena, Ascension and Tristan da Cunha'),
        value: 'Saint Helena, Ascension and Tristan da Cunha',
      },
      {
        label: t('Saint Kitts and Nevis'),
        value: 'Saint Kitts and Nevis',
      },
      {
        label: t('Saint Lucia'),
        value: 'Saint Lucia',
      },
      {
        label: t('Saint Martin'),
        value: 'Saint Martin',
      },
      {
        label: t('Saint Pierre and Miquelon'),
        value: 'Saint Pierre and Miquelon',
      },
      {
        label: t('Saint Vincent and the Grenadines'),
        value: 'Saint Vincent and the Grenadines',
      },
      {
        label: t('Samoa'),
        value: 'Samoa',
      },
      {
        label: t('San Marino'),
        value: 'San Marino',
      },
      {
        label: t('São Tomé and Príncipe'),
        value: 'São Tomé and Príncipe',
      },
      {
        label: t('Saudi Arabia'),
        value: 'Saudi Arabia',
      },
      {
        label: t('Senegal'),
        value: 'Senegal',
      },
      {
        label: t('Serbia'),
        value: 'Serbia',
      },
      {
        label: t('Seychelles'),
        value: 'Seychelles',
      },
      {
        label: t('Sierra Leone'),
        value: 'Sierra Leone',
      },
      {
        label: t('Singapore'),
        value: 'Singapore',
      },
      {
        label: t('Sint Maarten'),
        value: 'Sint Maarten',
      },
      {
        label: t('Slovakia'),
        value: 'Slovakia',
      },
      {
        label: t('Slovenia'),
        value: 'Slovenia',
      },
      {
        label: t('Solomon Islands'),
        value: 'Solomon Islands',
      },
      {
        label: t('Somalia'),
        value: 'Somalia',
      },
      {
        label: t('South Africa'),
        value: 'South Africa',
      },
      {
        label: t('South Georgia'),
        value: 'South Georgia',
      },
      {
        label: t('South Korea'),
        value: 'South Korea',
      },
      {
        label: t('South Sudan'),
        value: 'South Sudan',
      },
      {
        label: t('Spain'),
        value: 'Spain',
      },
      {
        label: t('Sri Lanka'),
        value: 'Sri Lanka',
      },
      {
        label: t('Sudan'),
        value: 'Sudan',
      },
      {
        label: t('Suriname'),
        value: 'Suriname',
      },
      {
        label: t('Svalbard and Jan Mayen'),
        value: 'Svalbard and Jan Mayen',
      },
      {
        label: t('Sweden'),
        value: 'Sweden',
      },
      {
        label: t('Switzerland'),
        value: 'Switzerland',
      },
      {
        label: t('Syria'),
        value: 'Syria',
      },
      {
        label: t('Taiwan'),
        value: 'Taiwan',
      },
      {
        label: t('Tajikistan'),
        value: 'Tajikistan',
      },
      {
        label: t('Tanzania'),
        value: 'Tanzania',
      },
      {
        label: t('Thailand'),
        value: 'Thailand',
      },
      {
        label: t('Timor-Leste'),
        value: 'Timor-Leste',
      },
      {
        label: t('Togo'),
        value: 'Togo',
      },
      {
        label: t('Tokelau'),
        value: 'Tokelau',
      },
      {
        label: t('Tonga'),
        value: 'Tonga',
      },
      {
        label: t('Trinidad and Tobago'),
        value: 'Trinidad and Tobago',
      },
      {
        label: t('Tunisia'),
        value: 'Tunisia',
      },
      {
        label: t('Turkey'),
        value: 'Turkey',
      },
      {
        label: t('Turkmenistan'),
        value: 'Turkmenistan',
      },
      {
        label: t('Turks and Caicos Islands'),
        value: 'Turks and Caicos Islands',
      },
      {
        label: t('Tuvalu'),
        value: 'Tuvalu',
      },
      {
        label: t('Uganda'),
        value: 'Uganda',
      },
      {
        label: t('Ukraine'),
        value: 'Ukraine',
      },
      {
        label: t('United Arab Emirates'),
        value: 'United Arab Emirates',
      },
      {
        label: t('United Kingdom'),
        value: 'United Kingdom',
      },
      {
        label: t('United States'),
        value: 'United States',
      },
      {
        label: t('United States Minor Outlying Islands'),
        value: 'United States Minor Outlying Islands',
      },
      {
        label: t('United States Virgin Islands'),
        value: 'United States Virgin Islands',
      },
      {
        label: t('Uruguay'),
        value: 'Uruguay',
      },
      {
        label: t('Uzbekistan'),
        value: 'Uzbekistan',
      },
      {
        label: t('Vanuatu'),
        value: 'Vanuatu',
      },
      {
        label: t('Vatican City'),
        value: 'Vatican City',
      },
      {
        label: t('Venezuela'),
        value: 'Venezuela',
      },
      {
        label: t('Vietnam'),
        value: 'Vietnam',
      },
      {
        label: t('Wallis and Futuna'),
        value: 'Wallis and Futuna',
      },
      {
        label: t('Western Sahara'),
        value: 'Western Sahara',
      },
      {
        label: t('Yemen'),
        value: 'Yemen',
      },
      {
        label: t('Zambia'),
        value: 'Zambia',
      },
      {
        label: t('Zimbabwe'),
        value: 'Zimbabwe',
      },
    ]
    return options
  })

  return { countriesList }
}


