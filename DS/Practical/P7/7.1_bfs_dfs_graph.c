/*
 * Practical 7.1: BFS and DFS on a Graph
 * Menu driven program that reads an undirected graph as an adjacency matrix
 * and traverses it using Breadth First Search and Depth First Search.
 */

#include <stdio.h>
#include <stdlib.h>

#define MAX 20

int adj[MAX][MAX];
int visited[MAX];
int vertices;

void bfs(int start)
{
	int queue[MAX];
	int front = 0;
	int rear = 0;
	int i, vertex;

	for (i = 0; i < vertices; i++)
		visited[i] = 0;

	queue[rear++] = start;
	visited[start] = 1;

	printf("BFS: ");
	while (front < rear)
	{
		vertex = queue[front++];
		printf("%d ", vertex);

		for (i = 0; i < vertices; i++)
		{
			if (adj[vertex][i] == 1 && visited[i] == 0)
			{
				visited[i] = 1;
				queue[rear++] = i;
			}
		}
	}
	printf("\n");
}

void dfs(int vertex)
{
	int i;

	visited[vertex] = 1;
	printf("%d ", vertex);

	for (i = 0; i < vertices; i++)
	{
		if (adj[vertex][i] == 1 && visited[i] == 0)
			dfs(i);
	}
}

int main()
{
	int edges, i, j, u, v, start, choice;

	printf("Enter number of vertices: ");
	scanf("%d", &vertices);

	printf("Enter number of edges: ");
	scanf("%d", &edges);

	for (i = 0; i < vertices; i++)
	{
		for (j = 0; j < vertices; j++)
			adj[i][j] = 0;
	}

	printf("Enter %d edges (u v):\n", edges);
	for (i = 0; i < edges; i++)
	{
		scanf("%d %d", &u, &v);
		adj[u][v] = 1;
		adj[v][u] = 1;
	}

	while (1)
	{
		printf("\n--- Graph Traversal Menu ---\n");
		printf("1. BFS\n");
		printf("2. DFS\n");
		printf("3. Exit\n");
		printf("Enter choice: ");
		scanf("%d", &choice);

		switch (choice)
		{
			case 1:
				printf("Enter start vertex: ");
				scanf("%d", &start);
				bfs(start);
				break;
			case 2:
				printf("Enter start vertex: ");
				scanf("%d", &start);
				for (i = 0; i < vertices; i++)
					visited[i] = 0;
				printf("DFS: ");
				dfs(start);
				printf("\n");
				break;
			case 3:
				exit(0);
			default:
				printf("Invalid choice\n");
		}
	}

	return 0;
}

/*
 * Output:
 * Enter number of vertices: 6
 * Enter number of edges: 6
 * Enter 6 edges (u v):
 * 0 1
 * 0 2
 * 1 3
 * 2 4
 * 3 5
 * 4 5
 *
 * --- Graph Traversal Menu ---
 * 1. BFS
 * 2. DFS
 * 3. Exit
 * Enter choice: 1
 * Enter start vertex: 0
 * BFS: 0 1 2 3 4 5
 * Enter choice: 2
 * Enter start vertex: 0
 * DFS: 0 1 3 5 4 2
 * Enter choice: 2
 * Enter start vertex: 2
 * DFS: 2 0 1 3 5 4
 * Enter choice: 3
 */
