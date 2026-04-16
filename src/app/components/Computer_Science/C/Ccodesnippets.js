export const CcodeSnippets = {
    cexp1: `#include <stdio.h>
#include <ctype.h>

#define SIZE 50

char s[SIZE];
int top = -1;

void push(char elem) {
    s[++top] = elem;
}

char pop() {
    return (s[top--]);
}

int pr(char elem) {
    switch (elem) {
        case '#':
            return 0;
        case '(':
            return 1;
        case '+':
        case '-':
            return 2;
        case '*':
        case '/':
        case '%':
            return 3;
        case '^':
            return 4;
    }
    return -1;
}

int main() {
    char infx[50], pofx[50], ch;
    int i = 0, k = 0;

    printf("Read the Infix Expression ? ");
    scanf("%s", infx);

    push('#');

    while ((ch = infx[i++]) != '\\0') {
        if (ch == '(') {
            push(ch);
        } else if (isalnum(ch)) {
            pofx[k++] = ch;
        } else if (ch == ')') {
            while (s[top] != '(') {
                pofx[k++] = pop();
            }
            pop();
        } else {
            while (pr(s[top]) >= pr(ch)) {
                pofx[k++] = pop();
            }
            push(ch);
        }
    }

    while (s[top] != '#') {
        pofx[k++] = pop();
    }

    pofx[k] = '\\0';

    printf("Given Infix Expn: %s  Postfix Expn: %s\\n", infx, pofx);

    return 0;
}`,

    cexp2: `#include <stdio.h>

void towers(int n, char source, char dest, char auxiliary) {
    if (n == 1) {
        printf("Move disk 1 from %c to %c\\n", source, dest);
        return;
    }
    
    towers(n - 1, source, auxiliary, dest);
    printf("Move disk %d from %c to %c\\n", n, source, dest);
    towers(n - 1, auxiliary, dest, source);
}

int main() {
    int n;
    
    printf("Enter the number of disks: ");
    scanf("%d", &n);
    
    if (n < 1 || n > 10) {
        printf("Please enter between 1 and 10 disks.\\n");
        return 1;
    }
    
    printf("Solution for Tower of Hanoi with %d disks:\\n", n);
    printf("Moving from rod A to rod C using rod B as auxiliary\\n\\n");
    
    towers(n, 'A', 'C', 'B');
    
    return 0;
}`,

    cexp3: `#include <stdio.h>

int main() {
    char op;
    double num1, num2;

    printf("Enter operator (+, -, *, /): ");
    scanf(" %c", &op);

    printf("Enter two numbers: ");
    scanf("%lf %lf", &num1, &num2);

    switch (op) {
        case '+':
            printf("%.2lf + %.2lf = %.2lf\\n", num1, num2, num1 + num2);
            break;

        case '-':
            printf("%.2lf - %.2lf = %.2lf\\n", num1, num2, num1 - num2);
            break;

        case '*':
            printf("%.2lf * %.2lf = %.2lf\\n", num1, num2, num1 * num2);
            break;

        case '/':
            if (num2 != 0)
                printf("%.2lf / %.2lf = %.2lf\\n", num1, num2, num1 / num2);
            else
                printf("Error! Division by zero is not allowed.\\n");
            break;

        default:
            printf("Invalid operator!\\n");
            break;
    }

    return 0;
}`
};