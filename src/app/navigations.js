const navigations = [
  { label: "LABS", type: "label" },
  {
    name: "IOT Lab",
    children: [
      { name: "LED On/Off", path: "/led", iconText: "D1" },
      { name: "LED-Button ", path: "/LEDBtn", iconText: "D2" }
    ]
  },
  {
    name: "Analog Electronics",
    children: [
      { name: "Inverting Comparator", path: "/inverting-comparator"}
    ]
  },
  {
  name: "C",
  children: [
    { name: "Infix to Postfix", path: "/c/exp1", iconText: "C1" },
    { name: "Tower of Hanoi", path: "/c/exp2", iconText: "C2" },
    { name: "Calculator", path: "/c/exp3", iconText: "C3" }
  ]
},
{
  name: "Cpp",
  children: [
    { name: "Fibonacci Series", path: "/cpp/exp1", iconText: "CP1" },
    { name: "Character Check", path: "/cpp/exp2", iconText: "CP2" },
    { name: "Palindrome Number", path: "/cpp/exp3", iconText: "CP3" }
  ]
},
{
  name: "Java",
  children: [
    { name: "Grade Evaluator", path: "/java/exp1", iconText: "J1" },
    { name: "Inheritance Demo", path: "/java/exp2", iconText: "J2" },
    { name: "Matrix Addition", path: "/java/exp3", iconText: "J3" }
  ]
},
{
  name: "Python",
  children: [
    { name: "Test Marks Analysis", path: "/python/exp1", iconText: "P1" },
    { name: "Bar Graph Plot", path: "/python/exp2", iconText: "P2" },
    { name: "String Analysis", path: "/python/exp3", iconText: "P3" }
  ]
}
];

export default navigations;
