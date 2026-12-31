export interface Subtopic {
  id: string;
  title: string;
}

export interface Module {
  id: string;
  number: number;
  title: string;
  sections: Subtopic[];
}

export interface Level {
  id: string;
  number: number;
  title: string;
  modules: Module[];
}

export const SQL_SYLLABUS: Level[] = [
  {
    id: 'stage-1',
    number: 1,
    title: 'Database and DBMS Fundamentals',
    modules: [
      {
        id: 'm1',
        number: 1,
        title: 'Introduction to Data and Databases',
        sections: [
          { id: '1.1', title: 'Understanding Data' },
          { id: '1.2', title: 'Database Fundamentals' },
          { id: '1.3', title: 'Database Structure and Terminology' },
          { id: '1.4', title: 'Database Operations' },
        ],
      },
      {
        id: 'm2',
        number: 2,
        title: 'DBMS Concepts and Relational Database Systems',
        sections: [
          { id: '2.1', title: 'DBMS Fundamentals' },
          { id: '2.2', title: 'Types of DBMS' },
          { id: '2.3', title: 'DBMS versus RDBMS' },
          { id: '2.4', title: 'Relational Database Concepts' },
          { id: '2.5', title: "Codd's 12 Rules" },
          { id: '2.6', title: 'Database Architecture' },
        ],
      },
    ],
  },
  {
    id: 'stage-2',
    number: 2,
    title: 'Introduction to SQL and MySQL',
    modules: [
      {
        id: 'm3',
        number: 3,
        title: 'Introduction to SQL',
        sections: [
          { id: '3.1', title: 'SQL Fundamentals' },
          { id: '3.2', title: 'Types of SQL Commands' },
          { id: '3.3', title: 'SQL Standards and Database Dialects' },
          { id: '3.4', title: 'MySQL Environment' },
        ],
      },
    ],
  },
  {
    id: 'stage-3',
    number: 3,
    title: 'Data Types and DDL Commands',
    modules: [
      {
        id: 'm4',
        number: 4,
        title: 'SQL Data Types',
        sections: [
          { id: '4.1', title: 'Numeric Data Types' },
          { id: '4.2', title: 'String Data Types' },
          { id: '4.3', title: 'Date and Time Data Types' },
          { id: '4.4', title: 'Other Data Types' },
          { id: '4.5', title: 'Data Type Concepts' },
        ],
      },
      {
        id: 'm5',
        number: 5,
        title: 'DDL — Data Definition Language',
        sections: [
          { id: '5.1', title: 'CREATE Statement' },
          { id: '5.2', title: 'ALTER Statement' },
          { id: '5.3', title: 'DROP Statement' },
          { id: '5.4', title: 'TRUNCATE Statement' },
          { id: '5.5', title: 'RENAME Statement' },
          { id: '5.6', title: 'Database and Table Inspection' },
        ],
      },
    ],
  },
  {
    id: 'stage-4',
    number: 4,
    title: 'Constraints and DML Commands',
    modules: [
      {
        id: 'm6',
        number: 6,
        title: 'Constraints and Keys',
        sections: [
          { id: '6.1', title: 'Constraint Fundamentals' },
          { id: '6.2', title: 'Types of Constraints' },
          { id: '6.3', title: 'Types of Database Keys' },
          { id: '6.4', title: 'Referential Integrity' },
          { id: '6.5', title: 'Practical Constraint Operations' },
        ],
      },
      {
        id: 'm7',
        number: 7,
        title: 'DML — Data Manipulation Language',
        sections: [
          { id: '7.1', title: 'INSERT Statement' },
          { id: '7.2', title: 'UPDATE Statement' },
          { id: '7.3', title: 'DELETE Statement' },
          { id: '7.4', title: 'REPLACE Statement' },
          { id: '7.5', title: 'LOAD DATA Statement' },
          { id: '7.6', title: 'DML Practical Concepts' },
        ],
      },
    ],
  },
  {
    id: 'stage-5',
    number: 5,
    title: 'DQL and Basic SQL Querying',
    modules: [
      {
        id: 'm8',
        number: 8,
        title: 'DQL — Data Query Language',
        sections: [
          { id: '8.1', title: 'SELECT Statement' },
          { id: '8.2', title: 'Aliases' },
          { id: '8.3', title: 'SQL Expressions' },
          { id: '8.4', title: 'SQL Operators' },
          { id: '8.5', title: 'Set Operations' },
        ],
      },
      {
        id: 'm9',
        number: 9,
        title: 'SQL Clauses',
        sections: [
          { id: '9.1', title: 'FROM' },
          { id: '9.2', title: 'WHERE' },
          { id: '9.3', title: 'GROUP BY' },
          { id: '9.4', title: 'HAVING' },
          { id: '9.5', title: 'ORDER BY' },
          { id: '9.6', title: 'LIMIT and OFFSET' },
          { id: '9.7', title: 'Other Clauses and Modifiers' },
          { id: '9.8', title: 'Logical Query Execution Order' },
        ],
      },
    ],
  },
  {
    id: 'stage-6',
    number: 6,
    title: 'SQL Functions',
    modules: [
      {
        id: 'm10',
        number: 10,
        title: 'Single-Row and Scalar Functions',
        sections: [
          { id: '10.1', title: 'Function Fundamentals' },
          { id: '10.2', title: 'String Functions' },
          { id: '10.3', title: 'Numeric Functions' },
          { id: '10.4', title: 'Date and Time Functions' },
          { id: '10.5', title: 'Conversion Functions' },
          { id: '10.6', title: 'Conditional Functions' },
          { id: '10.7', title: 'Information Functions' },
          { id: '10.8', title: 'JSON Functions' },
          { id: '10.9', title: 'Other Function Families' },
        ],
      },
      {
        id: 'm11',
        number: 11,
        title: 'Aggregate and Multi-Row Functions',
        sections: [
          { id: '11.1', title: 'Aggregate Function Fundamentals' },
          { id: '11.2', title: 'Basic Aggregate Functions' },
          { id: '11.3', title: 'Additional Aggregate Functions' },
          { id: '11.4', title: 'Aggregation Concepts' },
          { id: '11.5', title: 'Advanced Aggregation' },
        ],
      },
    ],
  },
  {
    id: 'stage-7',
    number: 7,
    title: 'Subqueries and Nested Queries',
    modules: [
      {
        id: 'm12',
        number: 12,
        title: 'Subqueries',
        sections: [
          { id: '12.1', title: 'Subquery Fundamentals' },
          { id: '12.2', title: 'Based on Return Type' },
          { id: '12.3', title: 'Based on Location' },
          { id: '12.4', title: 'Subquery Operators' },
          { id: '12.5', title: 'Nested Subqueries' },
          { id: '12.6', title: 'Correlated Subqueries' },
          { id: '12.7', title: 'Employee and Manager Relationship Queries' },
          { id: '12.8', title: 'Advanced Subquery Problems' },
        ],
      },
    ],
  },
  {
    id: 'stage-8',
    number: 8,
    title: 'Joins and Relationships',
    modules: [
      {
        id: 'm13',
        number: 13,
        title: 'Database Relationships and JOIN Operations',
        sections: [
          { id: '13.1', title: 'Database Relationships' },
          { id: '13.2', title: 'JOIN Fundamentals' },
          { id: '13.3', title: 'Types of Joins' },
          { id: '13.4', title: 'Advanced JOIN Concepts' },
          { id: '13.5', title: 'JOIN Practice' },
        ],
      },
    ],
  },
  {
    id: 'stage-9',
    number: 9,
    title: 'Advanced SQL Querying',
    modules: [
      {
        id: 'm14',
        number: 14,
        title: 'Common Table Expressions',
        sections: [
          { id: '14.1', title: 'CTE Fundamentals' },
          { id: '14.2', title: 'Types of CTEs' },
          { id: '14.3', title: 'Recursive CTEs' },
        ],
      },
      {
        id: 'm15',
        number: 15,
        title: 'Window Functions',
        sections: [
          { id: '15.1', title: 'Fundamentals' },
          { id: '15.2', title: 'Ranking Functions' },
          { id: '15.3', title: 'Value Functions' },
          { id: '15.4', title: 'Aggregate Window Functions' },
          { id: '15.5', title: 'Advanced Window Concepts' },
        ],
      },
      {
        id: 'm16',
        number: 16,
        title: 'Advanced Data Transformation',
        sections: [
          { id: '16.1', title: 'Conditional Transformation' },
          { id: '16.2', title: 'Advanced Grouping' },
          { id: '16.3', title: 'Advanced Filtering' },
          { id: '16.4', title: 'Advanced Query Patterns' },
        ],
      },
    ],
  },
  {
    id: 'stage-10',
    number: 10,
    title: 'Database Design and Normalization',
    modules: [
      {
        id: 'm17',
        number: 17,
        title: 'Database Design and Normalization',
        sections: [
          { id: '17.1', title: 'Database Design Fundamentals' },
          { id: '17.2', title: 'Types of Attributes' },
          { id: '17.3', title: 'Functional Dependencies' },
          { id: '17.4', title: 'Normalization' },
          { id: '17.5', title: 'Database Design Strategies' },
        ],
      },
    ],
  },
  {
    id: 'stage-11',
    number: 11,
    title: 'DCL and Database Security',
    modules: [
      {
        id: 'm18',
        number: 18,
        title: 'DCL — Data Control Language',
        sections: [
          { id: '18.1', title: 'User Management' },
          { id: '18.2', title: 'Privileges' },
          { id: '18.3', title: 'Role Management' },
        ],
      },
      {
        id: 'm19',
        number: 19,
        title: 'Database Security and Administration',
        sections: [
          { id: '19.1', title: 'Database Security' },
          { id: '19.2', title: 'Database Administration' },
          { id: '19.3', title: 'Backup and Recovery' },
        ],
      },
    ],
  },
  {
    id: 'stage-12',
    number: 12,
    title: 'TCL and Transactions',
    modules: [
      {
        id: 'm20',
        number: 20,
        title: 'TCL — Transaction Control Language',
        sections: [
          { id: '20.1', title: 'Transaction Fundamentals' },
          { id: '20.2', title: 'TCL Commands' },
          { id: '20.3', title: 'ACID Properties' },
          { id: '20.4', title: 'Transaction Isolation Levels' },
          { id: '20.5', title: 'Concurrency Problems' },
          { id: '20.6', title: 'Locking Mechanisms' },
          { id: '20.7', title: 'Advanced Transaction Internals' },
          { id: '20.8', title: 'Advanced Transaction Commands' },
        ],
      },
    ],
  },
  {
    id: 'stage-13',
    number: 13,
    title: 'Indexing and Query Optimization',
    modules: [
      {
        id: 'm21',
        number: 21,
        title: 'Indexes and Performance Tuning',
        sections: [
          { id: '21.1', title: 'Index Fundamentals' },
          { id: '21.2', title: 'Index Types' },
          { id: '21.3', title: 'Index Commands and Operations' },
          { id: '21.4', title: 'Composite Index Concepts' },
          { id: '21.5', title: 'Query Optimization' },
          { id: '21.6', title: 'Performance Tools' },
          { id: '21.7', title: 'Performance Practice' },
        ],
      },
    ],
  },
  {
    id: 'stage-14',
    number: 14,
    title: 'Advanced MySQL and Database Internals',
    modules: [
      {
        id: 'm22',
        number: 22,
        title: 'Views and Stored Programs',
        sections: [
          { id: '22.1', title: 'Views' },
          { id: '22.2', title: 'Stored Procedures' },
          { id: '22.3', title: 'Stored Functions' },
          { id: '22.4', title: 'Control-Flow Statements' },
          { id: '22.5', title: 'Cursors' },
          { id: '22.6', title: 'Error Handling' },
          { id: '22.7', title: 'Triggers' },
          { id: '22.8', title: 'Events' },
        ],
      },
      {
        id: 'm23',
        number: 23,
        title: 'Advanced MySQL Features',
        sections: [
          { id: '23.1', title: 'JSON' },
          { id: '23.2', title: 'Full-Text Search' },
          { id: '23.3', title: 'Temporary and Derived Objects' },
          { id: '23.4', title: 'Partitioning' },
          { id: '23.5', title: 'Spatial SQL' },
        ],
      },
      {
        id: 'm24',
        number: 24,
        title: 'Database Architecture and Internals',
        sections: [
          { id: '24.1', title: 'MySQL Architecture' },
          { id: '24.2', title: 'InnoDB Internals' },
          { id: '24.3', title: 'Storage Concepts' },
          { id: '24.4', title: 'Query Processing' },
        ],
      },
      {
        id: 'm25',
        number: 25,
        title: 'Replication, High Availability and Scaling',
        sections: [
          { id: '25.1', title: 'Replication' },
          { id: '25.2', title: 'High Availability' },
          { id: '25.3', title: 'Scaling' },
        ],
      },
    ],
  },
  {
    id: 'stage-15',
    number: 15,
    title: 'Application Integration and Practical SQL',
    modules: [
      {
        id: 'm26',
        number: 26,
        title: 'SQL with Python, Django and Backend Applications',
        sections: [
          { id: '26.1', title: 'SQL with Python' },
          { id: '26.2', title: 'SQL with Django' },
          { id: '26.3', title: 'SQL in Backend Applications' },
        ],
      },
      {
        id: 'm27',
        number: 27,
        title: 'SQL Problem-Solving, Interviews and Projects',
        sections: [
          { id: '27.1', title: 'Beginner SQL Problems' },
          { id: '27.2', title: 'Intermediate SQL Problems' },
          { id: '27.3', title: 'Advanced SQL Problems' },
          { id: '27.4', title: 'SQL Interview Theory' },
          { id: '27.5', title: 'Practical Interview Exercises' },
          { id: '27.6', title: 'Real-World SQL Projects' },
          { id: '27.7', title: 'Cross-Database Comparison: Oracle vs MySQL 8.x' },
        ],
      },
    ],
  },
];
