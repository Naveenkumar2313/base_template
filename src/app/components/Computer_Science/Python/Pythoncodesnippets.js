export const PythoncodeSnippets = {
    pythonexp1: `test1= float (input ("Enter the first test marks"))
test2= float (input ("Enter the 2nd test marks"))
test3= float (input ("Enter the 3rd test marks"))
marks= []
marks. append(test1)
marks. append(test2)
marks. append(test3)
print(marks)
marks. sort (reverse=1)
print ("Marks after sorting ")
print(marks)
avg = ((marks [0] +marks [1]))/2
print ("The average marks of the student", avg)`,
    pythonexp2:`import matplotlib.pyplot as plt 
import pandas as pd 
import numpy as np 
 
days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'] 
values = [13,89,78,73,90,23,67] 
 
#Plot Bar Graph 
plt.bar(days,values,color='red') 
 
#Add labels and title 
plt.xlabel("Days",fontsize=12) 
plt.ylabel("tips",fontsize=12) 
 
#Display the plot 
plt.show()`,
    pythonexp3:`str=input ("Enter the Sentence ") 
w, d, l, u=0,0,0,0 
words=str.split () 
w=len (words) 
for i in str: 
    if i.isdigit(): 
        d=d+1 
    elif i.isupper(): 
        u=u+1 
    elif i.islower(): 
        l=l+1 
print ("Number of words", w) 
print ("Number of Digits", d) 
print ("Number of Uppercase Letters", u) 
print ("Number of Lowercase Letters", l)`};
