// Fictional sample data for the portfolio demos.
// Every organization, person, and record ID below is made up.
window.SAMPLE = {
  partners: [
    ["001Sx00000A1kQ2","Lakeshore Global Studies Center","Chicago","IL",41.88,-87.63,"University",2017],
    ["001Sx00000A1kQ3","Prairie State Community College","Peoria","IL",40.69,-89.59,"Community college",2022],
    ["001Sx00000A1kQ4","Riverbend Asia Society","St. Louis","MO",38.63,-90.2,"Nonprofit",2019],
    ["001Sx00000A1kQ5","Twin Cities World Affairs Forum","Minneapolis","MN",44.98,-93.27,"Nonprofit",2016],
    ["001Sx00000A1kQ6","Great Lakes Language Academy","Milwaukee","WI",43.04,-87.91,"K-12",2023],
    ["001Sx00000A1kQ7","Motor City International Exchange","Detroit","MI",42.33,-83.05,"Nonprofit",2020],
    ["001Sx00000A1kQ8","Hoosier Institute for Global Learning","Indianapolis","IN",39.77,-86.16,"University",2018],
    ["001Sx00000A1kQ9","Bayside International School","San Francisco","CA",37.77,-122.42,"K-12",2021],
    ["001Sx00000A1kR1","Pacific Rim Policy Lab","Seattle","WA",47.61,-122.33,"University",2016],
    ["001Sx00000A1kR2","Desert Bloom Cultural Center","Phoenix","AZ",33.45,-112.07,"Museum",2024],
    ["001Sx00000A1kR3","Front Range World Council","Denver","CO",39.74,-104.99,"Nonprofit",2019],
    ["001Sx00000A1kR4","Lone Star Asia Initiative","Houston","TX",29.76,-95.37,"Nonprofit",2017],
    ["001Sx00000A1kR5","Hill Country Global Classroom","Austin","TX",30.27,-97.74,"K-12",2025],
    ["001Sx00000A1kR6","Peachtree Center for International Education","Atlanta","GA",33.75,-84.39,"University",2018],
    ["001Sx00000A1kR7","Tidewater Global Studies Program","Norfolk","VA",36.85,-76.29,"University",2022],
    ["001Sx00000A1kR8","Capitol Exchange Council","Washington","DC",38.9,-77.04,"Nonprofit",2016],
    ["001Sx00000A1kR9","Harbor City Museum of World Cultures","Baltimore","MD",39.29,-76.61,"Museum",2021],
    ["001Sx00000A1kS1","Empire Bridge Foundation","New York","NY",40.71,-74.01,"Nonprofit",2016],
    ["001Sx00000A1kS2","Commonwealth Language Institute","Boston","MA",42.36,-71.06,"University",2019],
    ["001Sx00000A1kS3","Three Rivers Global Partnership","Pittsburgh","PA",40.44,-80.0,"Nonprofit",2023],
    ["001Sx00000A1kS4","Bluegrass International Learning","Louisville","KY",38.25,-85.76,"Community college",2024],
    ["001Sx00000A1kS5","Magnolia World Affairs Council","New Orleans","LA",29.95,-90.07,"Nonprofit",2020],
    ["001Sx00000A1kS6","Cascade Asia Education Network","Portland","OR",45.52,-122.68,"K-12",2022],
    ["001Sx00000A1kS7","Salt Flats Global Scholars","Salt Lake City","UT",40.76,-111.89,"University",2025],
    ["001Sx00000A1kS8","Aloha Pacific Exchange","Honolulu","HI",21.31,-157.86,"Nonprofit",2018]
  ].map(r => ({id:r[0],name:r[1],city:r[2],state:r[3],lat:r[4],lon:r[5],type:r[6],since:r[7]})),

  campaigns: [
    {id:"701Sx00000C9aA1",name:"Spring 2027 Teacher Workshop",city:"Chicago",lat:41.88,lon:-87.63,miles:300,members:["001Sx00000A1kQ2"]},
    {id:"701Sx00000C9aA2",name:"Fall 2027 Southern Roundtable",city:"Atlanta",lat:33.75,lon:-84.39,miles:450,members:[]},
    {id:"701Sx00000C9aA3",name:"Pacific Northwest Forum",city:"Seattle",lat:47.61,lon:-122.33,miles:250,members:["001Sx00000A1kR1"]}
  ],

  people: [
    ["003Sx00000P7aB1","Maren Holloway","Professor of Economics","Lakeshore University","IL",["Trade and economics"],true],
    ["003Sx00000P7aB2","Daniel Okafor","Senior Fellow","Capitol Policy Institute","DC",["Security","Technology"],true],
    ["003Sx00000P7aB3","Lena Castellanos","Director of Programs","Desert Bloom Cultural Center","AZ",["Arts and culture","Education"],false],
    ["003Sx00000P7aB4","Hiroshi Tanabe","Partner","Tanabe & Royce LLP","NY",["Law","Trade and economics"],true],
    ["003Sx00000P7aB5","Priya Raman","Climate Program Lead","Greenline Foundation","CA",["Climate and energy"],true],
    ["003Sx00000P7aB6","Thomas Lindqvist","Former Ambassador","Retired","VA",["Security","Law"],true],
    ["003Sx00000P7aB7","Grace Mbeki","Superintendent","Hill Country Schools","TX",["Education"],false],
    ["003Sx00000P7aB8","Samuel Ortega","Chief Economist","Gulf Coast Bank","TX",["Trade and economics"],true],
    ["003Sx00000P7aB9","Ava Lindgren","Reporter","Northstar Public Radio","MN",["Media","Technology"],true],
    ["003Sx00000P7aC1","Noah Feldstein","Professor of Public Health","Commonwealth University","MA",["Public health"],true],
    ["003Sx00000P7aC2","Isabel Marquez","Curator","Harbor City Museum of World Cultures","MD",["Arts and culture"],false],
    ["003Sx00000P7aC3","Kenji Mori","VP, Supply Chain","Pacific Rim Logistics","WA",["Trade and economics","Technology"],true],
    ["003Sx00000P7aC4","Olivia Chambers","Executive Director","Magnolia World Affairs Council","LA",["Education","Media"],false],
    ["003Sx00000P7aC5","Rafael Duarte","Energy Analyst","Front Range Energy Group","CO",["Climate and energy","Trade and economics"],true],
    ["003Sx00000P7aC6","Hannah Wexler","Associate Professor of Law","Empire State Law School","NY",["Law","Security"],true],
    ["003Sx00000P7aC7","Marcus Bell","Mayor (former)","City of Riverbend","MO",["Education","Public health"],true],
    ["003Sx00000P7aC8","Yara Haddad","AI Policy Researcher","Bayside Tech Institute","CA",["Technology","Security"],true],
    ["003Sx00000P7aC9","Peter Novak","High School Teacher","Great Lakes Language Academy","WI",["Education"],false],
    ["003Sx00000P7aD1","Claire Dubois","Documentary Filmmaker","Independent","GA",["Arts and culture","Media"],true],
    ["003Sx00000P7aD2","Victor Achebe","Global Health Advisor","Peachtree Health Alliance","GA",["Public health"],true],
    ["003Sx00000P7aD3","Sofia Brennan","Trade Counsel","Brennan Trade Advisors","IL",["Law","Trade and economics"],false],
    ["003Sx00000P7aD4","Elliot Park","Engineer","Cascade Renewables","OR",["Climate and energy","Technology"],false],
    ["003Sx00000P7aD5","Nadia Rahimi","Editor","Pacific Ledger","HI",["Media"],true],
    ["003Sx00000P7aD6","Joel Whitaker","Colonel (ret.)","Tidewater Security Forum","VA",["Security"],true]
  ].map(r => ({id:r[0],name:r[1],title:r[2],org:r[3],state:r[4],topics:r[5],speaker:r[6]}))
};
