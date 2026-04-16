export const JavacodeSnippets = {
    javaexp1:`import java.util.Scanner;

public class Main {

    public static void main(String[] args) {
        // Create a Scanner object to read user input
        Scanner scanner = new Scanner(System.in);

        System.out.print("Enter your grade (A, B, C, D, or F): ");
        // Read a single character from the user input
        char grade = scanner.next().charAt(0);

        // The switch statement evaluates the value of 'grade'
        switch (grade) {
            case 'A':
                System.out.println("Excellent! You got an A.");
                break;
            case 'B':
                System.out.println("Good job! You got a B.");
                break;
            case 'C':
                System.out.println("You passed. You got a C.");
                break;
            case 'D':
                System.out.println("You barely passed with a D.");
                break;
            case 'F':
                System.out.println("You failed. Better luck next time.");
                break;
            default:
                System.out.println("Invalid grade entered.");
                break;
        }

        System.out.println("Your grade is " + grade);
        
        // Close the scanner to prevent resource leaks
        scanner.close();
    }
}`,

    javaexp2:`// Main class that contains the main method
public class Main { 
    public static void main (String [] args) { 
        Shape s; 
        Circle c = new Circle (); 
        Triangle t = new Triangle (); 
        Square sq = new Square (); 
        
        //Circle object 
        s = c; 
        s.draw (); 
        s.erase(); 
        System.out.println(" "); 
        
        //Triangle object 
        s = t; 
        s.draw (); 
        s.erase (); 
        System.out.println(" "); 
        
        //Square object 
        s = sq; 
        s.draw (); 
        s.erase (); 
    } //end main 
} //end Main

// Shape class definition
class Shape { 
    void draw () { 
        System.out.println("Shape class, drawing called."); 
    } 
    void erase () { 
        System.out.println("Shape class, erase called."); 
    } 
} 

// Circle class definition
class Circle extends Shape { 
    void draw () { 
        System.out.println("Circle class, drawing called."); 
    } 
    void erase () { 
        System.out.println("Circle class, erase called."); 
    } 
} 

// Triangle class definition
class Triangle extends Shape { 
    void draw () { 
        System.out.println("Triangle class, drawing called."); 
    } 
    void erase () { 
        System.out.println("Triangle class, erase called."); 
    } 
} 

// Square class definition
class Square extends Shape { 
    void draw () { 
        System.out.println("Square class, drawing called."); 
    }
    void erase () { 
        System.out.println("Square class, erase called."); 
    } 
}`,

    javaexp3:`public class Main { 
    public static void main(String[] args) { 
        if (args.length != 1) { 
            System.out.println("Please provide the value of n as a command line argument."); 
            System.out.println("Usage: java Main <n>"); 
            System.out.println("Example: java Main 3"); 
            return; 
        } 
        
        int n;
        try {
            n = Integer.parseInt(args[0]); 
        } catch (NumberFormatException e) {
            System.out.println("Please provide a valid integer for n.");
            return;
        }
        
        if (n <= 0) { 
            System.out.println("Please provide a valid positive integer for n."); 
            return; 
        } 
        
        int[][] matrixA = new int[n][n]; 
        int[][] matrixB = new int[n][n]; 
        
        // Initialize matrix A with random values 
        initializeMatrix(matrixA); 
        // Initialize matrix B with random values 
        initializeMatrix(matrixB); 
        
        System.out.println("Matrix A:"); 
        printMatrix(matrixA); 
        System.out.println("Matrix B:"); 
        printMatrix(matrixB); 
        
        int[][] sumMatrix = addMatrices(matrixA, matrixB); 
        System.out.println("Sum of Matrices:"); 
        printMatrix(sumMatrix); 
    } 
    
    // Function to initialize a matrix with random values 
    public static void initializeMatrix(int[][] matrix) { 
        int n = matrix.length; 
        for (int i = 0; i < n; i++) { 
            for (int j = 0; j < n; j++) { 
                matrix[i][j] = (int) (Math.random() * 10); // Assign random values from 0 to 9 
            } 
        } 
    } 
    
    // Function to add two matrices 
    public static int[][] addMatrices(int[][] matrixA, int[][] matrixB) { 
        int n = matrixA.length;
        int[][] sumMatrix = new int[n][n]; 
        for (int i = 0; i < n; i++) { 
            for (int j = 0; j < n; j++) { 
                sumMatrix[i][j] = matrixA[i][j] + matrixB[i][j]; 
            } 
        } 
        return sumMatrix; 
    } 
    
    // Function to print a matrix 
    public static void printMatrix(int[][] matrix) { 
        int n = matrix.length; 
        for (int i = 0; i < n; i++) { 
            for (int j = 0; j < n; j++) { 
                System.out.print(matrix[i][j] + " "); 
            } 
            System.out.println(); 
        } 
        System.out.println(); 
    } 
}`};