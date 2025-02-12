export default function useCountriesListWithCode() {
  const { t } = useI18n()

  const countriesList = computed(() => {
    const options = [
      {
        "label": t('Afghanistan'),
        "value": "AF"
      },
      {
        "label": t('Albania'),
        "value": "AL"
      },
      {
        "label": t('Algeria'),
        "value": "DZ"
      },
      {
        "label": t('American Samoa'),
        "value": "AS"
      },
      {
        "label": t('AndorrA'),
        "value": "AD"
      },
      {
        "label": t('Angola'),
        "value": "AO"
      },
      {
        "label": t('Anguilla'),
        "value": "AI"
      },
      {
        "label": t('Antarctica'),
        "value": "AQ"
      },
      {
        "label": t('Antigua and Barbuda'),
        "value": "AG"
      },
      {
        "label": t('Argentina'),
        "value": "AR"
      },
      {
        "label": t('Armenia'),
        "value": "AM"
      },
      {
        "label": t('Aruba'),
        "value": "AW"
      },
      {
        "label": t('Australia'),
        "value": "AU"
      },
      {
        "label": t('Austria'),
        "value": "AT"
      },
      {
        "label": t('Azerbaijan'),
        "value": "AZ"
      },
      {
        "label": t('Bahamas'),
        "value": "BS"
      },
      {
        "label": t('Bahrain'),
        "value": "BH"
      },
      {
        "label": t('Bangladesh'),
        "value": "BD"
      },
      {
        "label": t('Barbados'),
        "value": "BB"
      },
      {
        "label": t('Belarus'),
        "value": "BY"
      },
      {
        "label": t('Belgium'),
        "value": "BE"
      },
      {
        "label": t('Belize'),
        "value": "BZ"
      },
      {
        "label": t('Benin'),
        "value": "BJ"
      },
      {
        "label": t('Bermuda'),
        "value": "BM"
      },
      {
        "label": t('Bhutan'),
        "value": "BT"
      },
      {
        "label": t('Bolivia'),
        "value": "BO"
      },
      {
        "label": t('Bosnia and Herzegovina'),
        "value": "BA"
      },
      {
        "label": t('Botswana'),
        "value": "BW"
      },
      {
        "label": t('Bouvet Island'),
        "value": "BV"
      },
      {
        "label": t('Brazil'),
        "value": "BR"
      },
      {
        "label": t('British Indian Ocean Territory'),
        "value": "IO"
      },
      {
        "label": t('Brunei Darussalam'),
        "value": "BN"
      },
      {
        "label": t('Bulgaria'),
        "value": "BG"
      },
      {
        "label": t('Burkina Faso'),
        "value": "BF"
      },
      {
        "label": t('Burundi'),
        "value": "BI"
      },
      {
        "label": t('Cambodia'),
        "value": "KH"
      },
      {
        "label": t('Cameroon'),
        "value": "CM"
      },
      {
        "label": t('Canada'),
        "value": "CA"
      },
      {
        "label": t('Cape Verde'),
        "value": "CV"
      },
      {
        "label": t('Cayman Islands'),
        "value": "KY"
      },
      {
        "label": t('Central African Republic'),
        "value": "CF"
      },
      {
        "label": t('Chad'),
        "value": "TD"
      },
      {
        "label": t('Chile'),
        "value": "CL"
      },
      {
        "label": t('China'),
        "value": "CN"
      },
      {
        "label": t('Christmas Island'),
        "value": "CX"
      },
      {
        "label": t('Cocos (Keeling) Islands'),
        "value": "CC"
      },
      {
        "label": t('Colombia'),
        "value": "CO"
      },
      {
        "label": t('Comoros'),
        "value": "KM"
      },
      {
        "label": t('Congo'),
        "value": "CG"
      },
      {
        "label": t('Congo, The Democratic Republic of the'),
        "value": "CD"
      },
      {
        "label": t('Cook Islands'),
        "value": "CK"
      },
      {
        "label": t('Costa Rica'),
        "value": "CR"
      },
      {
        "label": t(`Cote D'Ivoire`),
        "value": "CI"
      },
      {
        "label": t('Croatia'),
        "value": "HR"
      },
      {
        "label": t('Cuba'),
        "value": "CU"
      },
      {
        "label": t('Cyprus'),
        "value": "CY"
      },
      {
        "label": t('Czech Republic'),
        "value": "CZ"
      },
      {
        "label": t('Denmark'),
        "value": "DK"
      },
      {
        "label": t('Djibouti'),
        "value": "DJ"
      },
      {
        "label": t('Dominica'),
        "value": "DM"
      },
      {
        "label": t('Dominican Republic'),
        "value": "DO"
      },
      {
        "label": t('Ecuador'),
        "value": "EC"
      },
      {
        "label": t('Egypt'),
        "value": "EG"
      },
      {
        "label": t('El Salvador'),
        "value": "SV"
      },
      {
        "label": t('Equatorial Guinea'),
        "value": "GQ"
      },
      {
        "label": t('Eritrea'),
        "value": "ER"
      },
      {
        "label": t('Estonia'),
        "value": "EE"
      },
      {
        "label": t('Ethiopia'),
        "value": "ET"
      },
      {
        "label": t('Falkland Islands (Malvinas'),
        "value": "FK"
      },
      {
        "label": t('Faroe Islands'),
        "value": "FO"
      },
      {
        "label": t('Fiji'),
        "value": "FJ"
      },
      {
        "label": t('Finland'),
        "value": "FI"
      },
      {
        "label": t('France'),
        "value": "FR"
      },
      {
        "label": t('French Guiana'),
        "value": "GF"
      },
      {
        "label": t('French Polynesia'),
        "value": "PF"
      },
      {
        "label": t('French Southern Territories'),
        "value": "TF"
      },
      {
        "label": t('Gabon'),
        "value": "GA"
      },
      {
        "label": t('Gambia'),
        "value": "GM"
      },
      {
        "label": t('Georgia'),
        "value": "GE"
      },
      {
        "label": t('Germany'),
        "value": "DE"
      },
      {
        "label": t('Ghana'),
        "value": "GH"
      },
      {
        "label": t('Gibraltar'),
        "value": "GI"
      },
      {
        "label": t('Greece'),
        "value": "GR"
      },
      {
        "label": t('Greenland'),
        "value": "GL"
      },
      {
        "label": t('Grenada'),
        "value": "GD"
      },
      {
        "label": t('Guadeloupe'),
        "value": "GP"
      },
      {
        "label": t('Guam'),
        "value": "GU"
      },
      {
        "label": t('Guatemala'),
        "value": "GT"
      },
      {
        "label": t('Guernsey'),
        "value": "GG"
      },
      {
        "label": t('Guinea'),
        "value": "GN"
      },
      {
        "label": t('Guinea-Bissau'),
        "value": "GW"
      },
      {
        "label": t('Guyana'),
        "value": "GY"
      },
      {
        "label": t('Haiti'),
        "value": "HT"
      },
        {
            label: t('Haiti'),
            value: 'HT'
        },
        {
            label: t('Heard Island and Mcdonald Islands'),
            value: 'HM'
        },
        {
            label: t('Holy See (Vatican City State)'),
            value: 'VA'
        },
        {
            label: t('Honduras'),
            value: 'HN'
        },
        {
            label: t('Hong Kong'),
            value: 'HK'
        },
        {
            label: t('Hungary'),
            value: 'HU'
        },
        {
            label: t('Iceland'),
            value: 'IS'
        },
        {
            label: t('India'),
            value: 'IN'
        },
        {
            label: t('Indonesia'),
            value: 'ID'
        },
        {
            label: t('Iran, Islamic Republic Of'),
            value: 'IR'
        },
        {
            label: t('Iraq'),
            value: 'IQ'
        },
        {
            label: t('Ireland'),
            value: 'IE'
        },
        {
            label: t('Isle of Man'),
            value: 'IM'
        },
        {
            label: t('Israel'),
            value: 'IL'
        },
        {
            label: t('Italy'),
            value: 'IT'
        },
        {
            label: t('Jamaica'),
            value: 'JM'
        },
        {
            label: t('Japan'),
            value: 'JP'
        },
        {
            label: t('Jersey'),
            value: 'JE'
        },
        {
            label: t('Jordan'),
            value: 'JO'
        },
        {
            label: t('Kazakhstan'),
            value: 'KZ'
        },
        {
            label: t('Kenya'),
            value: 'KE'
        },
        {
            label: t('Kiribati'),
            value: 'KI'
        },
        {
            label: t(`Korea, Democratic People'S Republic of`),
            value: 'KP'
        },
        {
            label: t('Korea, Republic of'),
            value: 'KR'
        },
        {
            label: t('Kuwait'),
            value: 'KW'
        },
        {
            label: t('Kyrgyzstan'),
            value: 'KG'
        },
        {
            label: t('land Islands'),
            value: 'AX'
        },
        {
            label: t(`Lao People'S Democratic Republic`),
            value: 'LA'
        },
        {
            label: t('Latvia'),
            value: 'LV'
        },
        {
            label: t('Lebanon'),
            value: 'LB'
        },
        {
            label: t('Lesotho'),
            value: 'LS'
        },
        {
            label: t('Liberia'),
            value: 'LR'
        },
        {
            label: t('Libyan Arab Jamahiriya'),
            value: 'LY'
        },
        {
            label: t('Liechtenstein'),
            value: 'LI'
        },
        {
            label: t('Lithuania'),
            value: 'LT'
        },
        {
            label: t('Luxembourg'),
            value: 'LU'
        },
        {
            label: t('Macao'),
            value: 'MO'
        },
        {
            label: t('Macedonia, The Former Yugoslav Republic of'),
            value: 'MK'
        },
        {
            label: t('Madagascar'),
            value: 'MG'
        },
        {
            label: t('Malawi'),
            value: 'MW'
        },
        {
            label: t('Malaysia'),
            value: 'MY'
        },
        {
            label: t('Maldives'),
            value: 'MV'
        },
        {
            label: t('Mali'),
            value: 'ML'
        },
        {
            label: t('Malta'),
            value: 'MT'
        },
        {
            label: t('Marshall Islands'),
            value: 'MH'
        },
        {
            label: t('Martinique'),
            value: 'MQ'
        },
        {
            label: t('Mauritania'),
            value: 'MR'
        },
        {
            label: t('Mauritius'),
            value: 'MU'
        },
        {
            label: t('Mayotte'),
            value: 'YT'
        },
        {
            label: t('Mexico'),
            value: 'MX'
        },
        {
            label: t('Micronesia, Federated States of'),
            value: 'FM'
        },
        {
            label: t('Moldova, Republic of'),
            value: 'MD'
        },
        {
            label: t('Monaco'),
            value: 'MC'
        },
        {
            label: t('Mongolia'),
            value: 'MN'
        },
        {
            label: t('Montenegro'),
            value: 'ME'
        },
        {
            label: t('Montserrat'),
            value: 'MS'
        },
        {
            label: t('Morocco'),
            value: 'MA'
        },
        {
            label: t('Mozambique'),
            value: 'MZ'
        },
        {
            label: t('Myanmar'),
            value: 'MM'
        },
          {
              label: t('Namibia'),
              value: 'NA'
          },
          {
              label: t('Nauru'),
              value: 'NR'
          },
          {
              label: t('Nepal'),
              value: 'NP'
          },
          {
              label: t('Netherlands'),
              value: 'NL'
          },
          {
              label: t('Netherlands Antilles'),
              value: 'AN'
          },
          {
              label: t('New Caledonia'),
              value: 'NC'
          },
          {
              label: t('New Zealand'),
              value: 'NZ'
          },
          {
              label: t('Nicaragua'),
              value: 'NI'
          },
          {
              label: t('Niger'),
              value: 'NE'
          },
          {
              label: t('Nigeria'),
              value: 'NG'
          },
          {
              label: t('Niue'),
              value: 'NU'
          },
          {
              label: t('Norfolk Island'),
              value: 'NF'
          },
          {
              label: t('Northern Mariana Islands'),
              value: 'MP'
          },
          {
              label: t('Norway'),
              value: 'NO'
          },
          {
              label: t('Oman'),
              value: 'OM'
          },
          {
              label: t('Pakistan'),
              value: 'PK'
          },
          {
              label: t('Palau'),
              value: 'PW'
          },
          {
              label: t('Palestinian Territory, Occupied'),
              value: 'PS'
          },
          {
              label: t('Panama'),
              value: 'PA'
          },
          {
              label: t('Papua New Guinea'),
              value: 'PG'
          },
          {
              label: t('Paraguay'),
              value: 'PY'
          },
          {
              label: t('Peru'),
              value: 'PE'
          },
          {
              label: t('Philippines'),
              value: 'PH'
          },
          {
              label: t('Pitcairn'),
              value: 'PN'
          },
          {
              label: t('Poland'),
              value: 'PL'
          },
          {
              label: t('Portugal'),
              value: 'PT'
          },
          {
              label: t('Puerto Rico'),
              value: 'PR'
          },
          {
              label: t('Qatar'),
              value: 'QA'
          },
          {
              label: t('Reunion'),
              value: 'RE'
          },
          {
              label: t('Romania'),
              value: 'RO'
          },
          {
              label: t('Russian Federation'),
              value: 'RU'
          },
          {
              label: t('Rwanda'),
              value: 'RW'
          },
          {
              label: t('Saint Helena'),
              value: 'SH'
          },
          {
              label: t('Saint Kitts and Nevis'),
              value: 'KN'
          },
          {
              label: t('Saint Lucia'),
              value: 'LC'
          },
          {
              label: t('Saint Pierre and Miquelon'),
              value: 'PM'
          },
          {
              label: t('Saint Vincent and the Grenadines'),
              value: 'VC'
          },
          {
              label: t('Samoa'),
              value: 'WS'
          },
          {
              label: t('San Marino'),
              value: 'SM'
          },
          {
              label: t('Sao Tome and Principe'),
              value: 'ST'
          },
          {
              label: t('Saudi Arabia'),
              value: 'SA'
          },
          {
              label: t('Senegal'),
              value: 'SN'
          },
          {
              label: t('Serbia'),
              value: 'RS'
          },
          {
              label: t('Seychelles'),
              value: 'SC'
          },
          {
              label: t('Sierra Leone'),
              value: 'SL'
          },
          {
              label: t('Singapore'),
              value: 'SG'
          },
          {
              label: t('Slovakia'),
              value: 'SK'
          },
          {
              label: t('Slovenia'),
              value: 'SI'
          },
          {
              label: t('Solomon Islands'),
              value: 'SB'
          },
          {
              label: t('Somalia'),
              value: 'SO'
          },
          {
              label: t('South Africa'),
              value: 'ZA'
          },
          {
              label: t('South Georgia and the South Sandwich Islands'),
              value: 'GS'
          },
          {
              label: t('Spain'),
              value: 'ES'
          },
          {
              label: t('Sri Lanka'),
              value: 'LK'
          },
          {
              label: t('Sudan'),
              value: 'SD'
          },
          {
              label: t('Suriname'),
              value: 'SR'
          },
          {
              label: t('Svalbard and Jan Mayen'),
              value: 'SJ'
          },
          {
              label: t('Swaziland'),
              value: 'SZ'
          },
          {
              label: t('Sweden'),
              value: 'SE'
          },
          {
              label: t('Switzerland'),
              value: 'CH'
          },
          {
              label: t('Syrian Arab Republic'),
              value: 'SY'
          },
          {
              label: t('Taiwan, Province of China'),
              value: 'TW'
          },
          {
              label: t('Tajikistan'),
              value: 'TJ'
          },
          {
              label: t('Tanzania, United Republic of'),
              value: 'TZ'
          },
          {
              label: t('Thailand'),
              value: 'TH'
          },
          {
              label: t('Timor-Leste'),
              value: 'TL'
          },
          {
              label: t('Togo'),
              value: 'TG'
          },
          {
              label: t('Tokelau'),
              value: 'TK'
          },
          {
              label: t('Tonga'),
              value: 'TO'
          },
          {
              label: t('Trinidad and Tobago'),
              value: 'TT'
          },
          {
              label: t('Tunisia'),
              value: 'TN'
          },
          {
              label: t('Turkey'),
              value: 'TR'
          },
          {
              label: t('Turkmenistan'),
              value: 'TM'
          },
          {
              label: t('Turks and Caicos Islands'),
              value: 'TC'
          },
          {
              label: t('Tuvalu'),
              value: 'TV'
          },
          {
              label: t('Uganda'),
              value: 'UG'
          },
          {
              label: t('Ukraine'),
              value: 'UA'
          },
          {
              label: t('United Arab Emirates'),
              value: 'AE'
          },
          {
              label: t('United Kingdom'),
              value: 'GB'
          },
          {
              label: t('United States'),
              value: 'US'
          },
          {
              label: t('United States Minor Outlying Islands'),
              value: 'UM'
          },
          {
              label: t('Uruguay'),
              value: 'UY'
          },
          {
              label: t('Uzbekistan'),
              value: 'UZ'
          },
          {
              label: t('Vanuatu'),
              value: 'VU'
          },
          {
              label: t('Venezuela'),
              value: 'VE'
          },
          {
              label: t('Viet Nam'),
              value: 'VN'
          },
          {
              label: t('Virgin Islands, British'),
              value: 'VG'
          },
          {
              label: t('Virgin Islands, U.S.'),
              value: 'VI'
          },
          {
              label: t('Wallis and Futuna'),
              value: 'WF'
          },
          {
              label: t('Western Sahara'),
              value: 'EH'
          },
          {
              label: t('Yemen'),
              value: 'YE'
          },
          {
              label: t('Zambia'),
              value: 'ZM'
          },
          {
              label: t('Zimbabwe'),
              value: 'ZW'
          }
      ]
  
    return options
  })

  return { countriesList }
}


